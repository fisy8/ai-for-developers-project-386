# Подходит ли встроенный SQLite для первой версии?

**Да, для одного процесса бэкенда и постоянного локального файла.** В закреплённой Node.js 24.23.0 `node:sqlite` доступен без флагов. Проверка подтвердила создание файла без ручной настройки SQLite, сохранение после штатного завершения процесса, изоляцию тестовых БД и возможность атомарно проверить пересечение и записать бронирование. **Совместимость со средой проверки Hexlet остаётся открытой:** зелёный запуск workflow не означает, что контейнер проекта выполнил тесты.

Исследование отвечает на [«Подходит ли встроенный SQLite для первой версии?»](https://github.com/fisy8/ai-for-developers-project-386/issues/27) по критериям решения [«Где хранить данные первой версии?»](https://github.com/fisy8/ai-for-developers-project-386/issues/12#issuecomment-7798325432). Дата проверки: 17 декабря 2026 года.

## Node.js и CI

| Среда | Что подтверждено |
| --- | --- |
| Node.js 24.23.0 | [`node:sqlite` в документации этой версии](https://nodejs.org/download/release/v24.23.0/docs/api/sqlite.html#sqlite) имеет статус **Stability 1.2 — Release candidate**. По [истории в исходнике документации](https://github.com/nodejs/node/blob/v24.23.0/doc/api/sqlite.md) модуль перестал требовать `--experimental-sqlite` с 22.13.0 и 23.4.0, а статус RC получил в 24.15.0. В 24.23.0 его можно явно отключить флагом [`--no-experimental-sqlite`](https://nodejs.org/download/release/v24.23.0/docs/api/cli.html#--no-experimental-sqlite). Локальный импорт без `NODE_OPTIONS` и флага включения сработал; SQLite сообщил версию 3.54.1. |
| GitHub Actions `check` | [Workflow](https://github.com/fisy8/ai-for-developers-project-386/blob/600f1dc948aa70c5e9701e46df53873d43830d69/.github/workflows/check.yml) использует `ubuntu-latest`, `mise-action`, `npm ci` и `mise run check`. [Версия закреплена в `mise.toml`](https://github.com/fisy8/ai-for-developers-project-386/blob/600f1dc948aa70c5e9701e46df53873d43830d69/mise.toml#L1-L4); [журнал запуска](https://github.com/fisy8/ai-for-developers-project-386/actions/runs/49981052114) показывает выбор Node.js 24.23.0 и добавление его в `PATH`. По версии среды модуль доступен без дополнительных настроек. Сам импорт в этом запуске не проверялся: текущая проверка приложения не использует `node:sqlite`, а эксперимент ниже выполнен локально. |
| `hexlet-check` | [Workflow](https://github.com/fisy8/ai-for-developers-project-386/blob/600f1dc948aa70c5e9701e46df53873d43830d69/.github/workflows/hexlet-check.yml) делегирует проверку `hexlet/project-action@release`. У [ревизии action из журнала](https://github.com/hexlet/project-action/blob/c6bdc46938fb7a9c1db4edea08a82ba7445685f4/action.yml) `using: node24` относится к самому action. [Код action](https://github.com/hexlet/project-action/blob/c6bdc46938fb7a9c1db4edea08a82ba7445685f4/src/index.js#L111-L155) получает имя образа проекта из ответа Hexlet, подтягивает `:latest` и запускает настройку и тесты через Docker Compose. [Изученный зелёный запуск](https://github.com/fisy8/ai-for-developers-project-386/actions/runs/49981052222) вывел `Tests will run during review step`: [при отключённых тестах action выходит до подготовки контейнера](https://github.com/hexlet/project-action/blob/c6bdc46938fb7a9c1db4edea08a82ba7445685f4/src/index.js#L175-L195). Версию Node.js, доступность `node:sqlite`, флаги и возможность записи во временный каталог внутри фактической среды проверки проекта по этому запуску подтвердить нельзя. |

## Файл и изоляция тестов

- [`DatabaseSync(path)`](https://nodejs.org/download/release/v24.23.0/docs/api/sqlite.html#new-databasesyncpath-options) по умолчанию сразу открывает соединение на запись; [реализация Node.js](https://github.com/nodejs/node/blob/v24.23.0/src/node_sqlite.cc#L1036-L1047) передаёт `SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE`. Отдельный сервер и npm-драйвер не нужны. Приложению предстоит автоматически подготовить доступный на запись каталог и начальную пустую схему, а при перезапуске открыть тот же файл без удаления данных. Каталог должен сохраняться между запусками и вмещать [служебные файлы журнала SQLite](https://www.sqlite.org/isolation.html).
- Отдельное `DatabaseSync(':memory:')` на тест создаёт [приватную БД на одно соединение](https://www.sqlite.org/inmemorydb.html). Для проверки перезапуска и конкуренции нескольких соединений нужна файловая БД: отдельный временный каталог на тест, общий путь только для участников этого теста. Оба способа позволяют начинать с чистого состояния, не открывая файл локального приложения.

## Гарантии при бронировании

- [Транзакции SQLite](https://www.sqlite.org/lang_transaction.html) позволяют выполнить проверку пересечения и вставку на одном соединении в одной транзакции записи. [SQLite сериализует писателей](https://www.sqlite.org/isolation.html): одновременно на файл есть только один писатель, в том числе в WAL. Например, `BEGIN IMMEDIATE` запрашивает право записи до чтения. После успешной фиксации первым писателем следующий писатель, начавший новую транзакцию, увидит его бронирование. [Атомарность фиксации](https://www.sqlite.org/atomiccommit.html) означает, что изменения транзакции применяются целиком либо не применяются.
- SQLite сам не знает, что владелец календаря занят для всех типов встреч. Гарантия действует, если **каждый** путь записи соблюдает один инвариант: проверяет актуальные пересечения по всем типам встреч до вставки в той же защищённой операции. Чтение доступности до транзакции не годится как окончательная проверка. На одном соединении операции не изолированы друг от друга, поэтому разные запросы не должны вклиниваться в чужую транзакцию.
- [`SQLITE_BUSY`](https://www.sqlite.org/rescode.html#busy) — временная занятость БД, а не подтверждённый конфликт слота. Конкурирующий `BEGIN IMMEDIATE` может вернуть `SQLITE_BUSY`; при `BEGIN DEFERRED` ошибка возможна при повышении читающей транзакции до записывающей (в WAL в том числе [`SQLITE_BUSY_SNAPSHOT`](https://www.sqlite.org/rescode.html#busy_snapshot)). Нельзя повторять только вставку по старому результату: при повторе операции нужна свежая проверка. [`COMMIT` также может вернуть `SQLITE_BUSY`](https://www.sqlite.org/lang_transaction.html#implicit_versus_explicit_transactions), например при активном читателе в режиме rollback journal; в таком случае транзакция остаётся активной и её нужно завершить или откатить. Успех бронирования можно объявлять после успешной фиксации.
- [`DatabaseSync` синхронен](https://nodejs.org/download/release/v24.23.0/docs/api/sqlite.html#class-databasesync): SQL, дисковый ввод-вывод и ожидание блокировки занимают вызывающий поток. По умолчанию [`timeout` равен 0](https://nodejs.org/download/release/v24.23.0/docs/api/sqlite.html#new-databasesyncpath-options). Пригодность для первой версии предполагает короткие транзакции без внешнего ввода-вывода внутри и ограниченное ожидание или повторы при занятости. Эксперимент показывает возможность, а не выбирает режим журнала или стратегию повтора.

## Изолированная проверка

Запуск: macOS arm64, `mise` с Node.js 24.23.0, без зависимостей проекта. Два последовательных дочерних процесса проверяют штатный перезапуск: первый создаёт файл и фиксирует запись, второй читает её после завершения первого. Два соединения с тем же файлом затем воспроизводят конкуренцию в заданном порядке: второе получает `SQLITE_BUSY` при попытке начать запись, а его открытая читающая транзакция задерживает `COMMIT` первого. После фиксации второе соединение видит пересечение между разными типами, а смежный интервал принимает. `ROLLBACK` убирает пробную незавершённую запись; две БД `:memory:` независимы.

Воспроизведение из корня репозитория:

```bash
env -u NODE_OPTIONS mise exec -- node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const directory = mkdtempSync(join(tmpdir(), 'sqlite-v1-'));
const file = join(directory, 'probe.sqlite');
function child(sql) {
  return execFileSync(process.execPath, ['-e', `
    const db = new (require('node:sqlite').DatabaseSync)(process.argv[1]);
    ${sql}
    db.close();
  `, file], { encoding: 'utf8' }).trim();
}

try {
  assert.equal(process.version, 'v24.23.0');
  assert.equal(existsSync(file), false);
  child(`db.exec("BEGIN; CREATE TABLE probe (kind TEXT, start INT, end INT);"
    + "INSERT INTO probe VALUES ('saved', 0, 5); COMMIT");`);
  assert.equal(existsSync(file), true);
  assert.equal(child(`console.log(db.prepare('SELECT kind FROM probe').get().kind);`), 'saved');

  using a = new DatabaseSync(file);
  using b = new DatabaseSync(file);
  assert.equal(a.prepare('PRAGMA journal_mode').get().journal_mode, 'delete');
  const overlaps = (db, start, end) => db.prepare(
    'SELECT kind FROM probe WHERE start < ? AND end > ?'
  ).get(end, start);
  const isBusy = (error) => error.errcode === 5; // SQLITE_BUSY

  a.exec('BEGIN IMMEDIATE');
  assert.equal(overlaps(a, 10, 20), undefined);
  a.exec("INSERT INTO probe VALUES ('a', 10, 20)");
  assert.throws(() => b.exec('BEGIN IMMEDIATE'), isBusy);
  assert.equal(b.isTransaction, false);

  b.exec('BEGIN');
  assert.equal(overlaps(b, 10, 20), undefined); // запись a ещё не видна
  assert.throws(() => a.exec('COMMIT'), isBusy);
  assert.equal(a.isTransaction, true);
  b.exec('ROLLBACK');
  a.exec('COMMIT');

  b.exec('BEGIN IMMEDIATE');
  assert.equal(overlaps(b, 15, 25)?.kind, 'a'); // тип 'b' отклоняется
  assert.equal(overlaps(b, 20, 30), undefined);
  b.exec("INSERT INTO probe VALUES ('b', 20, 30); COMMIT");
  b.exec("BEGIN; INSERT INTO probe VALUES ('discard', 30, 40); ROLLBACK");
  assert.deepEqual(a.prepare('SELECT kind FROM probe ORDER BY start').all()
    .map(({ kind }) => kind), ['saved', 'a', 'b']);

  using memory1 = new DatabaseSync(':memory:');
  using memory2 = new DatabaseSync(':memory:');
  memory1.exec('CREATE TABLE private_probe (id INT)');
  assert.equal(memory2.prepare("SELECT name FROM sqlite_schema WHERE name='private_probe'")
    .get(), undefined);

  console.log(`OK: Node ${process.version}, SQLite ${process.versions.sqlite}, `
    + `${process.platform}/${process.arch}`);
} finally {
  rmSync(directory, { recursive: true });
}
JS
```

## Условия принятия решения

Один процесс бэкенда, постоянный локальный каталог, автоматическая подготовка пустого хранилища, независимые тестовые БД и соблюдение инварианта пересечения при записи. Поскольку API в статусе RC, опираться на закреплённый рантайм и повторить проверку при его обновлении. Если запуск в Hexlet нужен для приёмки, сначала подтвердить импорт и работу с временным файлом в реальной среде проверки проекта.

Схему и механизм защиты согласовать в [«Как представить расписание и бронирования в данных?»](https://github.com/fisy8/ai-for-developers-project-386/issues/19) и [«Как гарантировать отсутствие пересечений при конкурентной записи?»](https://github.com/fisy8/ai-for-developers-project-386/issues/20); подготовку путей и тестовых данных — в [«Как подготовить данные и окружение для локального запуска и CI?»](https://github.com/fisy8/ai-for-developers-project-386/issues/23).

Проверка использует условные интервалы и пару соединений, а не запросы к приложению. Она не измеряет задержки под нагрузкой и не проверяет аварийное восстановление, WAL, сетевую ФС или запуск с несколькими экземплярами бэкенда.

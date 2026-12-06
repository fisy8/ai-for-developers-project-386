import { Button, Container, List, Paper, Stack, Text, Title } from '@mantine/core';
import styles from './App.module.css';

const bookingPath = '/book';
const adminPath = '/admin';
const bookingLabel = 'Записаться';
const adminLabel = 'Админка';
const appName = 'Календарь звонков';

function Header() {
  return (
    <header className={styles.header}>
      <Container size="75rem" className={styles.headerContent}>
        <a className={styles.brand} href="/">
          <svg
            className={styles.brandIcon}
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 3v4m8-4v4M3 10h18m0 1V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
            <circle cx="16.5" cy="16.5" r="5" />
            <path d="M16.5 14v2.5l1.5 1" />
          </svg>
          {appName}
        </a>
        <nav className={styles.navigation} aria-label="Основная навигация">
          <a href={bookingPath}>{bookingLabel}</a>
          <a href={adminPath}>{adminLabel}</a>
        </nav>
      </Container>
    </header>
  );
}

function HomePage() {
  return (
    <Container component="main" size="75rem" className={styles.hero}>
      <Stack align="flex-start" gap="lg">
        <Text component="span" className={styles.eyebrow}>
          Быстрая запись на звонок
        </Text>
        <Title order={1} className={styles.headline}>
          {appName}
        </Title>
        <Text className={styles.summary} size="lg">
          Выберите тип встречи и удобное время для звонка
        </Text>
        <Button
          component="a"
          href={bookingPath}
          className={styles.bookingButton}
          size="md"
          radius="md"
          rightSection={<span aria-hidden="true">→</span>}
        >
          {bookingLabel}
        </Button>
      </Stack>

      <Paper component="section" aria-labelledby="features-heading" className={styles.features}>
        <Title order={2} id="features-heading" size="h3">
          Возможности
        </Title>
        <List className={styles.featureList} spacing="xs" size="sm">
          <List.Item>Выберите тип встречи и свободное время.</List.Item>
          <List.Item>Получите подтверждение записи.</List.Item>
          <List.Item>В админке можно создавать типы встреч и просматривать предстоящие записи.</List.Item>
        </List>
      </Paper>
    </Container>
  );
}

function UnavailablePage({ title }: { title: string }) {
  return (
    <Container component="main" size="75rem" className={styles.section}>
      <Stack align="flex-start">
        <Title order={1}>{title}</Title>
        <Text>Раздел пока недоступен</Text>
        <a className={styles.backLink} href="/">На главную</a>
      </Stack>
    </Container>
  );
}

function PageContent() {
  switch (window.location.pathname.replace(/\/$/, '')) {
    case bookingPath:
      return <UnavailablePage title={bookingLabel} />;
    case adminPath:
      return <UnavailablePage title={adminLabel} />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <div className={styles.page}>
      <Header />
      <PageContent />
    </div>
  );
}

import { once } from 'node:events';
import { createServer } from 'node:http';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { getHealth } from '../../frontend/src/api/generated/index.ts';
import { app } from '../src/app.ts';

const host = '127.0.0.1';
const server = createServer(app);
let baseUrl: string;

beforeAll(async () => {
  server.listen(0, host);
  await once(server, 'listening');

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Expected the test server to listen on a TCP port');
  }

  baseUrl = `http://${host}:${address.port}`;
});

afterAll(async () => {
  await server[Symbol.asyncDispose]();
});

test('getHealth returns HTTP 200 and the API status', async () => {
  const { data, response } = await getHealth({ baseUrl, throwOnError: true });

  expect(response.status).toBe(200);
  expect(data).toEqual({ status: 'ok' });
});

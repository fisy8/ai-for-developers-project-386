import { Container, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { getHealth } from './api/generated';

type ApiStatus = 'loading' | 'ok' | 'unavailable';

const statusLabels: Record<ApiStatus, string> = {
  loading: 'загрузка…',
  ok: 'ok',
  unavailable: 'недоступен',
};

export default function App() {
  const [status, setStatus] = useState<ApiStatus>('loading');

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      let nextStatus: ApiStatus;
      try {
        const { data } = await getHealth({
          baseUrl: window.location.origin,
          signal: controller.signal,
          throwOnError: true,
        });
        nextStatus = data?.status === 'ok' ? 'ok' : 'unavailable';
      } catch {
        nextStatus = 'unavailable';
      }

      if (!controller.signal.aborted) {
        setStatus(nextStatus);
      }
    }

    void checkHealth();
    return () => controller.abort();
  }, []);

  return (
    <Container component="main" size="sm" py="xl">
      <Stack>
        <Title order={1}>Календарь звонков</Title>
        <Text role="status">Статус API: {statusLabels[status]}</Text>
      </Stack>
    </Container>
  );
}

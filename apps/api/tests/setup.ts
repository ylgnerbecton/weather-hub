import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './helpers/openweather-server';

beforeAll(() => {
  server.listen({
    onUnhandledRequest: (request, print) => {
      const hostname = new URL(request.url).hostname;
      if (hostname === '127.0.0.1' || hostname === 'localhost') {
        return;
      }
      print.error();
    },
  });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

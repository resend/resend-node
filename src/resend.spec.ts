import type { MockInstance } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import type { ErrorResponse } from './interfaces';
import { Resend } from './resend';
import {
  mockErrorResponse,
  mockSuccessResponse,
} from './test-utils/mock-fetch';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

describe('Resend', () => {
  afterEach(() => fetchMock.resetMocks());
  afterAll(() => fetchMocker.disableMocks());

  describe('constructor options', () => {
    it('uses default baseUrl and userAgent when no options provided', () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      expect(resend.baseUrl).toBe('https://api.resend.com');
      expect(resend.userAgent).toMatch(/^resend-node:/);
    });

    it('uses custom baseUrl when options.baseUrl is provided', () => {
      const customBaseUrl = 'https://eu.api.resend.com';
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl: customBaseUrl,
      });

      expect(resend.baseUrl).toBe(customBaseUrl);
    });

    it('uses custom userAgent when options.userAgent is provided', () => {
      const customUserAgent = 'my-app/1.0';
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        userAgent: customUserAgent,
      });

      expect(resend.userAgent).toBe(customUserAgent);
    });

    it('uses both custom baseUrl and userAgent when both provided', () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl: 'https://custom.api.com',
        userAgent: 'custom-agent/2.0',
      });

      expect(resend.baseUrl).toBe('https://custom.api.com');
      expect(resend.userAgent).toBe('custom-agent/2.0');
    });

    it('uses RESEND_BASE_URL from env when no options.baseUrl provided', () => {
      const originalEnv = process.env;
      process.env = {
        ...originalEnv,
        RESEND_BASE_URL: 'https://env-base-url.example.com',
      };

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      expect(resend.baseUrl).toBe('https://env-base-url.example.com');

      process.env = originalEnv;
    });

    it('uses RESEND_USER_AGENT from env when no options.userAgent provided', () => {
      const originalEnv = process.env;
      process.env = {
        ...originalEnv,
        RESEND_USER_AGENT: 'env-user-agent/1.0',
      };

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      expect(resend.userAgent).toBe('env-user-agent/1.0');

      process.env = originalEnv;
    });

    it('options.baseUrl overrides RESEND_BASE_URL env', () => {
      const originalEnv = process.env;
      process.env = {
        ...originalEnv,
        RESEND_BASE_URL: 'https://env-base-url.example.com',
      };

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl: 'https://options-base-url.example.com',
      });
      expect(resend.baseUrl).toBe('https://options-base-url.example.com');

      process.env = originalEnv;
    });

    it('options.userAgent overrides RESEND_USER_AGENT env', () => {
      const originalEnv = process.env;
      process.env = {
        ...originalEnv,
        RESEND_USER_AGENT: 'env-user-agent/1.0',
      };

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        userAgent: 'options-user-agent/2.0',
      });
      expect(resend.userAgent).toBe('options-user-agent/2.0');

      process.env = originalEnv;
    });
  });

  describe('API key', () => {
    const authorizationHeaders = () =>
      fetchMock.mock.calls.map(([, init]) =>
        new Headers(init?.headers).get('Authorization'),
      );

    afterEach(() => vi.unstubAllEnvs());

    it('sends a string key on every request', async () => {
      const resend = new Resend('re_string_key');
      mockSuccessResponse({}, { headers: {} });
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();
      await resend.apiKeys.list();

      expect(resend.key).toBe('re_string_key');
      expect(authorizationHeaders()).toEqual([
        'Bearer re_string_key',
        'Bearer re_string_key',
      ]);
    });

    it('reads RESEND_API_KEY when no key is passed', async () => {
      vi.stubEnv('RESEND_API_KEY', 're_env_key');
      const resend = new Resend();
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(resend.key).toBe('re_env_key');
      expect(authorizationHeaders()).toEqual(['Bearer re_env_key']);
    });

    it('prefers a string key over RESEND_API_KEY', async () => {
      vi.stubEnv('RESEND_API_KEY', 're_env_key');
      const resend = new Resend('re_explicit_key');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(authorizationHeaders()).toEqual(['Bearer re_explicit_key']);
    });

    it('throws when no key is passed and RESEND_API_KEY is empty', () => {
      vi.stubEnv('RESEND_API_KEY', '');

      expect(() => new Resend()).toThrow('Missing API key');
    });

    it('tells the user to set RESEND_API_KEY when no key is found', () => {
      vi.stubEnv('RESEND_API_KEY', undefined);

      expect(() => new Resend()).toThrow(
        "Missing API key. Set RESEND_API_KEY in your server's environment before starting your app.",
      );
    });

    it('accepts process.env.RESEND_API_KEY passed to the constructor', async () => {
      vi.stubEnv('RESEND_API_KEY', 're_env_key');
      const resend = new Resend(process.env.RESEND_API_KEY);
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(authorizationHeaders()).toEqual(['Bearer re_env_key']);
    });

    it('calls a key function on every request and not before', async () => {
      const keyFunction = vi
        .fn<() => string>()
        .mockReturnValueOnce('token_1')
        .mockReturnValueOnce('token_2');
      const resend = new Resend(keyFunction);

      expect(keyFunction).not.toHaveBeenCalled();

      mockSuccessResponse({}, { headers: {} });
      mockSuccessResponse({}, { headers: {} });
      await resend.apiKeys.list();
      await resend.apiKeys.list();

      expect(keyFunction).toHaveBeenCalledTimes(2);
      expect(authorizationHeaders()).toEqual([
        'Bearer token_1',
        'Bearer token_2',
      ]);
    });

    it('ignores RESEND_API_KEY when a key function is passed', async () => {
      vi.stubEnv('RESEND_API_KEY', 're_env_key');
      const resend = new Resend(() => 'function_token');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(resend.key).toBeUndefined();
      expect(authorizationHeaders()).toEqual(['Bearer function_token']);
    });

    it('trims whitespace around the key function result', async () => {
      const resend = new Resend(() => ' \tpadded_token \n');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(authorizationHeaders()).toEqual(['Bearer padded_token']);
    });

    it('trims whitespace around a string key', async () => {
      const resend = new Resend(' \tre_padded_key \n');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(resend.key).toBe('re_padded_key');
      expect(authorizationHeaders()).toEqual(['Bearer re_padded_key']);
    });

    it('trims whitespace around RESEND_API_KEY', async () => {
      vi.stubEnv('RESEND_API_KEY', ' \tre_env_key \n');
      const resend = new Resend();
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(resend.key).toBe('re_env_key');
      expect(authorizationHeaders()).toEqual(['Bearer re_env_key']);
    });

    it('falls back to RESEND_API_KEY for a whitespace-only string key', async () => {
      vi.stubEnv('RESEND_API_KEY', 're_env_key');
      const resend = new Resend('   ');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(resend.key).toBe('re_env_key');
      expect(authorizationHeaders()).toEqual(['Bearer re_env_key']);
    });

    it('throws for a whitespace-only string key with no env key', () => {
      vi.stubEnv('RESEND_API_KEY', undefined);

      expect(() => new Resend(' \t\n ')).toThrow('Missing API key');
    });

    it('throws when RESEND_API_KEY is whitespace only', () => {
      vi.stubEnv('RESEND_API_KEY', '   ');

      expect(() => new Resend()).toThrow('Missing API key');
    });

    it('keeps the other request headers with a key function', async () => {
      const resend = new Resend(() => 'header_token', {
        userAgent: 'my-app/1.0',
      });
      mockSuccessResponse({}, { headers: {} });

      await resend.post(
        '/test',
        {},
        { idempotencyKey: 'idem-123', headers: { 'X-Custom': 'value' } },
      );

      const headers = new Headers(fetchMock.mock.calls[0][1]?.headers);
      expect(Object.fromEntries(headers.entries())).toEqual({
        authorization: 'Bearer header_token',
        'content-type': 'application/json',
        'idempotency-key': 'idem-123',
        'user-agent': 'my-app/1.0',
        'x-custom': 'value',
      });
    });

    it('does not call the key function for a path with a dot segment', async () => {
      const keyFunction = vi.fn(() => 'token');
      const resend = new Resend(keyFunction);

      const result = await resend.domains.remove('..');

      expect(result.error?.name).toBe('invalid_parameter');
      expect(keyFunction).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('awaits an async key function', async () => {
      const resend = new Resend(async () => 'async_token');
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(authorizationHeaders()).toEqual(['Bearer async_token']);
    });

    it.each([
      ['get', (r: Resend) => r.get('/test')],
      ['post', (r: Resend) => r.post('/test', {})],
      ['put', (r: Resend) => r.put('/test', {})],
      ['patch', (r: Resend) => r.patch('/test', {})],
      ['delete', (r: Resend) => r.delete('/test')],
    ])('sends the key function result on %s', async (_method, request) => {
      const resend = new Resend(() => 'verb_token');
      mockSuccessResponse({}, { headers: {} });

      await request(resend);

      expect(authorizationHeaders()).toEqual(['Bearer verb_token']);
    });

    it('calls the key function without the client as this', async () => {
      let receiver: unknown = 'not called';
      const resend = new Resend(function (this: unknown) {
        receiver = this;
        return 'token';
      });
      mockSuccessResponse({}, { headers: {} });

      await resend.apiKeys.list();

      expect(receiver).toBeUndefined();
    });

    it('returns an error without a request when the key function throws', async () => {
      const resend = new Resend(() => {
        throw new Error('No token available');
      });

      const result = await resend.apiKeys.list();

      expect(result).toEqual({
        data: null,
        error: {
          name: 'application_error',
          statusCode: null,
          message:
            'Unable to get the API key from the API key function: No token available',
        },
        headers: null,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('returns an error without a request when the key function rejects', async () => {
      const resend = new Resend(() => Promise.reject(new Error('Expired')));

      const result = await resend.emails.send({
        from: 'from@example.com',
        to: 'to@example.com',
        subject: 'Hello',
        text: 'Hello',
      });

      expect(result.error).toEqual({
        name: 'application_error',
        statusCode: null,
        message: 'Unable to get the API key from the API key function: Expired',
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('keeps the text when the key function rejects with a string', async () => {
      const resend = new Resend(() =>
        Promise.reject('token service down: 503'),
      );

      const result = await resend.apiKeys.list();

      expect(result.error).toEqual({
        name: 'application_error',
        statusCode: null,
        message:
          'Unable to get the API key from the API key function: token service down: 503',
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      ['an Error with no message', new Error('')],
      ['an object', { code: 503 }],
      ['undefined', undefined],
    ])('returns a generic error when the key function rejects with %s', async (_case, reason) => {
      const resend = new Resend(() => Promise.reject(reason));

      const result = await resend.apiKeys.list();

      expect(result.error).toEqual({
        name: 'application_error',
        statusCode: null,
        message: 'Unable to get the API key from the API key function.',
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      ['an empty string', ''],
      ['only spaces', '   '],
      ['an object', { token: 're_123' }],
      ['undefined', undefined],
    ])('returns an error without a request when the key function returns %s', async (_case, value) => {
      const resend = new Resend(() => value as string);

      const result = await resend.apiKeys.list();

      expect(result).toEqual({
        data: null,
        error: {
          name: 'missing_api_key',
          statusCode: null,
          message:
            'The API key function must return a non-empty string. No request was sent.',
        },
        headers: null,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      ['a line break', 'tok\nen'],
      ['a non-Latin-1 character', 'tok€en'],
    ])('returns an error without a request when the key has %s', async (_case, value) => {
      const resend = new Resend(() => value);

      const result = await resend.apiKeys.list();

      expect(result).toEqual({
        data: null,
        error: {
          name: 'invalid_api_key',
          statusCode: null,
          message:
            'The API key function returned a key that is not a valid header value. No request was sent.',
        },
        headers: null,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
      ['get', (r: Resend) => r.get('/test')],
      ['post', (r: Resend) => r.post('/test', {})],
      ['put', (r: Resend) => r.put('/test', {})],
      ['patch', (r: Resend) => r.patch('/test', {})],
      ['delete', (r: Resend) => r.delete('/test')],
    ])('returns the key function error without a request on %s', async (_method, request) => {
      const resend = new Resend(() => {
        throw new Error('No token available');
      });

      const result = await request(resend);

      expect(result.error?.name).toBe('application_error');
      expect(fetchMock).not.toHaveBeenCalled();
    });

    describe('with RESEND_DEBUG', () => {
      let consoleError: MockInstance<typeof console.error>;

      beforeEach(() => {
        vi.stubEnv('RESEND_DEBUG', 'true');
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      });

      afterEach(() => vi.restoreAllMocks());

      it('logs the key function error with its cause', async () => {
        const cause = new Error('fetch failed');
        const resend = new Resend(() => Promise.reject(cause));

        const result = await resend.apiKeys.list();

        expect(consoleError).toHaveBeenCalledWith('[Resend API Error]:', {
          error: result.error,
          path: '/api-keys',
          cause,
        });
      });

      it('does not log the key when it is not a valid header value', async () => {
        const resend = new Resend(() => 'secret\nkey');

        const result = await resend.apiKeys.list();

        expect(consoleError).toHaveBeenCalledWith('[Resend API Error]:', {
          error: result.error,
          path: '/api-keys',
        });
        expect(JSON.stringify(consoleError.mock.calls)).not.toContain('secret');
      });
    });
  });

  describe('fetchRequest with custom options', () => {
    it('sends request to custom baseUrl', async () => {
      const customBaseUrl = 'https://custom.api.resend.com';
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl: customBaseUrl,
      });

      mockSuccessResponse({ id: 'key-123' }, { headers: {} });

      await resend.apiKeys.list();

      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe(`${customBaseUrl}/api-keys`);
    });

    it.each([
      'https://custom.api.resend.com/',
      'https://custom.api.resend.com//',
    ])('does not produce a double slash for baseUrl %s', async (baseUrl) => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl,
      });

      mockSuccessResponse({ id: 'key-123' }, { headers: {} });

      await resend.apiKeys.list();

      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe('https://custom.api.resend.com/api-keys');
      expect(resend.baseUrl).toBe('https://custom.api.resend.com');
    });

    it('keeps a path prefix when stripping trailing slashes from baseUrl', () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        baseUrl: 'https://example.com/resend/',
      });

      expect(resend.baseUrl).toBe('https://example.com/resend');
    });

    it('sends custom User-Agent in request headers', async () => {
      const customUserAgent = 'my-integration/3.0';
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop', {
        userAgent: customUserAgent,
      });

      mockSuccessResponse({ id: 'key-123' }, { headers: {} });

      await resend.apiKeys.list();

      const requestOptions = fetchMock.mock.calls[0][1];
      const headers = requestOptions?.headers as Headers;
      expect(headers.get('User-Agent')).toBe(customUserAgent);
    });
  });

  describe('error logging', () => {
    const error = { name: 'validation_error', message: 'Invalid `to` field' };
    let consoleError: MockInstance<typeof console.error>;

    beforeEach(() => {
      vi.stubEnv('RESEND_DEBUG', undefined);
      consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockErrorResponse(error);
    });

    afterEach(() => {
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    });

    it('does not log API errors by default', async () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const result = await resend.apiKeys.list();

      expect(result.error).toEqual(error);
      expect(consoleError).not.toHaveBeenCalled();
    });

    it('does not log API errors when NODE_ENV is not production', async () => {
      vi.stubEnv('NODE_ENV', 'development');

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      await resend.apiKeys.list();

      expect(consoleError).not.toHaveBeenCalled();
    });

    it('logs API errors when RESEND_DEBUG is true', async () => {
      vi.stubEnv('RESEND_DEBUG', 'true');

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      await resend.apiKeys.list();

      expect(consoleError).toHaveBeenCalledWith('[Resend API Error]:', {
        status: 422,
        error,
        path: '/api-keys',
      });
    });
  });

  describe('API error names', () => {
    it.each<ErrorResponse['name']>([
      'suspended_api_key',
      'email_above_quota',
      'invalid_permission',
      'forge_not_enabled',
      'resource_locked',
      'forge_unavailable',
      'missing_required_parameter',
      'return_path_unavailable',
      'daily_search_quota_exceeded',
      'dns_lookup_failed',
      'service_unavailable',
    ])('returns the documented %s error', async (name) => {
      mockErrorResponse({ name, message: 'Error' });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const { error } = await resend.apiKeys.list();

      expect(error?.name).toBe(name);
    });
  });

  describe('cancellation', () => {
    it('cancels the request when the provided signal aborts', async () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const controller = new AbortController();
      const fetchStub = vi.fn((_url: string, init?: RequestInit) => {
        return new Promise<never>((_resolve, reject) => {
          if (!init?.signal) {
            reject(new Error('No AbortSignal passed to fetch'));
            return;
          }
          if (init.signal.aborted) {
            reject(
              new DOMException('The operation was aborted.', 'AbortError'),
            );
            return;
          }
          init.signal.addEventListener(
            'abort',
            () =>
              reject(
                new DOMException('The operation was aborted.', 'AbortError'),
              ),
            { once: true },
          );
        });
      });
      vi.stubGlobal('fetch', fetchStub);

      try {
        const promise = resend.emails.send(
          {
            from: 'admin@resend.com',
            to: 'user@resend.com',
            subject: 'Hello',
            text: 'Hello',
          },
          { signal: controller.signal },
        );
        controller.abort();
        const result = await promise;

        expect(result.error?.message).toBe(
          'Unable to fetch data. The request could not be resolved.',
        );
        expect(
          (fetchStub.mock.calls[0][1] as RequestInit).signal?.aborted,
        ).toBe(true);
      } finally {
        vi.unstubAllGlobals();
      }
    });

    const networkFailure = {
      data: null,
      error: {
        name: 'application_error',
        statusCode: null,
        message: 'Unable to fetch data. The request could not be resolved.',
      },
      headers: null,
    };

    function stubResponse(
      status: number,
      readBody: 'text' | 'json',
      rejection: unknown,
    ) {
      const response = new Response(null, { status });
      vi.spyOn(response, readBody).mockRejectedValue(rejection);
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => response),
      );
    }

    it.each([
      ['an AbortError', undefined],
      ['a string reason', 'user left the page'],
    ])('returns the network failure result when the abort hits an error body, with %s', async (_, reason) => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const controller = new AbortController();
      controller.abort(reason);
      stubResponse(400, 'text', controller.signal.reason);

      try {
        const result = await resend.emails.get('id', {
          signal: controller.signal,
        });

        expect(result).toEqual(networkFailure);
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('returns the network failure result when the abort hits a success body', async () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const controller = new AbortController();
      controller.abort();
      stubResponse(200, 'json', controller.signal.reason);

      try {
        const result = await resend.emails.get('id', {
          signal: controller.signal,
        });

        expect(result).toEqual(networkFailure);
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('keeps the status code when an error body read fails for another reason', async () => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const controller = new AbortController();
      controller.abort();
      stubResponse(500, 'text', new Error('socket hang up'));

      try {
        const result = await resend.emails.get('id', {
          signal: controller.signal,
        });

        expect(result.error).toEqual({
          name: 'application_error',
          statusCode: 500,
          message: 'socket hang up',
        });
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('still logs a network failure', async () => {
      vi.stubEnv('RESEND_DEBUG', 'true');
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      const consoleError = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          throw new TypeError('fetch failed');
        }),
      );

      try {
        await resend.emails.get('id', {
          signal: new AbortController().signal,
        });

        expect(consoleError).toHaveBeenCalledTimes(1);
      } finally {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        consoleError.mockRestore();
      }
    });
  });

  describe('dot segments in the request path', () => {
    it.each([
      ['emails.get', (r: Resend) => r.emails.get('..')],
      ['emails.cancel', (r: Resend) => r.emails.cancel('..')],
      ['domains.remove', (r: Resend) => r.domains.remove('.')],
      [
        'domains.remove with a relative path',
        (r: Resend) => r.domains.remove('../api-keys/key-id'),
      ],
      ['contacts.get', (r: Resend) => r.contacts.get({ email: '..' })],
      [
        'domains.remove with a backslash',
        (r: Resend) => r.domains.remove('..\\api-keys\\key-id'),
      ],
      [
        'emails.cancel with a tab inside the dots',
        (r: Resend) => r.emails.cancel('.\t.'),
      ],
    ])('%s returns an error without sending the request', async (_, call) => {
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(call(resend)).resolves.toEqual({
        data: null,
        error: {
          message: 'Path parameters cannot be `.` or `..`.',
          statusCode: null,
          name: 'invalid_parameter',
        },
        headers: null,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('still sends ids that only contain dots', async () => {
      mockSuccessResponse({}, {});

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
      await resend.emails.get('...');

      const [url] = fetchMock.mock.calls[0];
      expect(url).toBe('https://api.resend.com/emails/...');
    });
  });
});

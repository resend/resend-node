import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import type { ErrorResponse } from '../interfaces';
import { Resend } from '../resend';
import {
  mockErrorResponse,
  mockSuccessResponse,
  mockSuccessWithStatusCode,
} from '../test-utils/mock-fetch';
import type {
  GetSecurityCheckResponseSuccess,
  ListSecurityChecksResponseSuccess,
  RecheckSecurityChecksResponseSuccess,
} from './interfaces';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const apiKeysCheck: GetSecurityCheckResponseSuccess = {
  object: 'security_check',
  id: 'api_keys.recently_used',
  severity: 'medium',
  status: 'failed',
  title: '1 API key unused for 30 days',
  description: 'API keys that nobody uses are a risk if they leak.',
  criteria: 'Every API key was used in the last 30 days.',
  dashboard_url: 'https://resend.com/api-keys',
  evaluated_at: '2026-12-10T12:00:00.000Z',
  status_changed_at: '2026-12-09T12:00:00.000Z',
  finding_count: 1,
  findings: [
    {
      object: 'api_key',
      id: 'dacf4072-4119-4d88-932f-6202748ac7c8',
      name: 'Production',
    },
  ],
};

const sdkVersionsCheck: GetSecurityCheckResponseSuccess = {
  object: 'security_check',
  id: 'sdks.up_to_date',
  severity: 'low',
  status: 'failed',
  title: '1 outdated SDK version',
  description: 'Old SDK versions miss security fixes.',
  criteria: 'Every SDK that calls the API is on a supported version.',
  dashboard_url: null,
  evaluated_at: '2026-12-10T12:00:00.000Z',
  status_changed_at: null,
  finding_count: 1,
  findings: [
    {
      object: 'sdk_version',
      id: 'resend-node@4.0.0',
      name: 'resend-node 4.0.0',
      latest_version: '6.43.2',
      api_key_names: ['Production'],
      caller_count: 1,
    },
  ],
};

describe('SecurityChecks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.resetMocks();
  });

  afterAll(() => fetchMocker.disableMocks());

  describe('list', () => {
    it('lists security checks', async () => {
      const response: ListSecurityChecksResponseSuccess = {
        object: 'list',
        has_more: false,
        data: [apiKeysCheck, sdkVersionsCheck],
      };
      mockSuccessResponse(response);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(resend.securityChecks.list()).resolves.toEqual({
        data: response,
        error: null,
        headers: { 'content-type': 'application/json' },
      });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.resend.com/security-checks',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        }),
      );
    });

    it('returns the error when security checks are off for the team', async () => {
      const error: ErrorResponse = {
        name: 'not_found',
        message: 'The requested endpoint does not exist.',
        statusCode: 404,
      };
      mockErrorResponse(error, { status: 404 });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(resend.securityChecks.list()).resolves.toEqual({
        data: null,
        error,
        headers: { 'content-type': 'application/json' },
      });
    });
  });

  describe('get', () => {
    it('gets a security check', async () => {
      mockSuccessResponse(sdkVersionsCheck);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.securityChecks.get('sdks.up_to_date'),
      ).resolves.toEqual({
        data: sdkVersionsCheck,
        error: null,
        headers: { 'content-type': 'application/json' },
      });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.resend.com/security-checks/sdks.up_to_date',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        }),
      );
    });

    it('returns the error for an unknown check', async () => {
      const error: ErrorResponse = {
        name: 'not_found',
        message: 'Security check not found',
        statusCode: 404,
      };
      mockErrorResponse(error, { status: 404 });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(resend.securityChecks.get('unknown')).resolves.toEqual({
        data: null,
        error,
        headers: { 'content-type': 'application/json' },
      });
    });
  });

  describe('recheck', () => {
    it('asks for a new run of the security checks', async () => {
      const response: RecheckSecurityChecksResponseSuccess = {
        object: 'security_check_recheck',
      };
      mockSuccessWithStatusCode(response, 202);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(resend.securityChecks.recheck()).resolves.toEqual({
        data: response,
        error: null,
        headers: { 'content-type': 'application/json' },
      });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.resend.com/security-checks/recheck',
        expect.objectContaining({
          method: 'POST',
          headers: expect.any(Headers),
        }),
      );
    });

    it('returns the rate limit error', async () => {
      const error: ErrorResponse = {
        name: 'rate_limit_exceeded',
        message:
          'Too many rechecks. You can recheck 10 times an hour and 30 times a day.',
        statusCode: 429,
      };
      mockErrorResponse(error, { status: 429 });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(resend.securityChecks.recheck()).resolves.toEqual({
        data: null,
        error,
        headers: { 'content-type': 'application/json' },
      });
    });
  });
});

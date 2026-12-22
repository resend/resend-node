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
  ListSecurityCheckFindingsResponseSuccess,
  ListSecurityChecksResponseSuccess,
  RecheckSecurityChecksResponseSuccess,
} from './interfaces';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const apiKeysCheck: GetSecurityCheckResponseSuccess = {
  object: 'security_check',
  id: 'api_keys.recently_used',
  severity: 'low',
  status: 'failed',
  name: 'API key usage',
  description:
    "Nobody used these keys in the last 30 days. Delete the ones you don't need.",
  criteria: 'API keys should have been used in the last 30 days.',
  dashboard_url: 'https://resend.com/api-keys',
  updated_at: '2026-12-10 03:00:00+00',
  status_changed_at: '2026-12-03 03:00:00+00',
  finding_count: 1,
};

const sdkVersionsCheck: GetSecurityCheckResponseSuccess = {
  object: 'security_check',
  id: 'sdks.up_to_date',
  severity: 'medium',
  status: 'unknown',
  name: 'Resend client versions',
  description: "This check hasn't run yet.",
  criteria: 'Fewer than 20% of requests should come from outdated clients.',
  dashboard_url: null,
  updated_at: null,
  status_changed_at: null,
  finding_count: 0,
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

  describe('findings.list', () => {
    it('lists the findings of a security check', async () => {
      const response: ListSecurityCheckFindingsResponseSuccess = {
        object: 'list',
        has_more: false,
        data: [
          {
            object: 'api_key',
            id: 'dacf4072-4119-4d88-932f-6202748ac7c8',
            name: 'ci-deploy',
          },
        ],
      };
      mockSuccessResponse(response);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.securityChecks.findings.list({
          securityCheckId: 'api_keys.recently_used',
        }),
      ).resolves.toEqual({
        data: response,
        error: null,
        headers: { 'content-type': 'application/json' },
      });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.resend.com/security-checks/api_keys.recently_used/findings',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        }),
      );
    });

    it('lists outdated SDK versions, with or without their details', async () => {
      const response: ListSecurityCheckFindingsResponseSuccess = {
        object: 'list',
        has_more: false,
        data: [
          {
            object: 'sdk_version',
            id: 'resend-node@5.1.0',
            name: 'Node.js SDK 5.1.0',
            latest_version: '6.48.0',
            api_key_names: ['billing-worker'],
            caller_count: 1,
          },
          {
            object: 'sdk_version',
            id: 'resend-node@3.2.0',
            name: 'Node.js SDK 3.2.0',
            latest_version: null,
            api_key_names: null,
            caller_count: null,
          },
        ],
      };
      mockSuccessResponse(response);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.securityChecks.findings.list({
          securityCheckId: 'sdks.up_to_date',
        }),
      ).resolves.toMatchObject({ data: response, error: null });
    });

    it('returns the error for a check about members', async () => {
      const error: ErrorResponse = {
        name: 'validation_error',
        message:
          "Member findings aren't available through the API. View them in the dashboard, at the check's dashboard_url.",
        statusCode: 403,
      };
      mockErrorResponse(error, { status: 403 });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.securityChecks.findings.list({
          securityCheckId: 'members.mfa_enabled',
        }),
      ).resolves.toEqual({
        data: null,
        error,
        headers: { 'content-type': 'application/json' },
      });
    });
  });

  it('encodes the security check id in the path', async () => {
    mockSuccessResponse({});

    const resend = new Resend('[REDACTED:resend-api-key]');

    await resend.securityChecks.get('a/b?c#d');
    await resend.securityChecks.findings.list({ securityCheckId: 'a/b?c#d' });

    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls).toEqual([
      'https://api.resend.com/security-checks/a%2Fb%3Fc%23d',
      'https://api.resend.com/security-checks/a%2Fb%3Fc%23d/findings',
    ]);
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
          'Too many rechecks. You can recheck 10 times an hour and 50 times a day.',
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

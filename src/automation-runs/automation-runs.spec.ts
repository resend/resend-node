import createFetchMock from 'vitest-fetch-mock';
import { Resend } from '../resend';
import {
  mockErrorResponse,
  mockSuccessResponse,
} from '../test-utils/mock-fetch';
import type {
  CancelAutomationRunOptions,
  CancelAutomationRunResponseSuccess,
} from './interfaces/cancel-automation-run.interface';
import type {
  GetAutomationRunOptions,
  GetAutomationRunResponseSuccess,
} from './interfaces/get-automation-run.interface';
import type {
  ListAutomationRunsOptions,
  ListAutomationRunsResponseSuccess,
} from './interfaces/list-automation-runs.interface';
import type {
  RetryAutomationRunOptions,
  RetryAutomationRunResponseSuccess,
} from './interfaces/retry-automation-run.interface';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

afterEach(() => fetchMock.resetMocks());
afterAll(() => fetchMocker.disableMocks());

describe('get', () => {
  it('gets an automation run', async () => {
    const options: GetAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };
    const response: GetAutomationRunResponseSuccess = {
      object: 'automation_run',
      id: 'wr_456',
      status: 'completed',
      started_at: '2024-01-01 00:00:00+00',
      completed_at: '2024-01-01 00:01:00+00',
      created_at: '2024-01-01 00:00:00+00',
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          status: 'completed',
          output: null,
          error: null,
          started_at: '2024-01-01 00:00:00+00',
          completed_at: '2024-01-01 00:00:01+00',
          created_at: '2024-01-01 00:00:00+00',
        },
      ],
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    await expect(
      resend.automations.runs.get(options),
    ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "completed_at": "2024-01-01 00:01:00+00",
            "created_at": "2024-01-01 00:00:00+00",
            "id": "wr_456",
            "object": "automation_run",
            "started_at": "2024-01-01 00:00:00+00",
            "status": "completed",
            "steps": [
              {
                "completed_at": "2024-01-01 00:00:01+00",
                "created_at": "2024-01-01 00:00:00+00",
                "error": null,
                "key": "trigger_1",
                "output": null,
                "started_at": "2024-01-01 00:00:00+00",
                "status": "completed",
                "type": "trigger",
              },
            ],
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
  });

  it('returns error', async () => {
    const options: GetAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_invalid',
    };

    mockErrorResponse(
      { name: 'not_found', message: 'Automation run not found' },
      {},
    );

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.get(options);
    expect(result.error).not.toBeNull();
  });
});

describe('list', () => {
  it('lists automation runs', async () => {
    const options: ListAutomationRunsOptions = {
      automationId: 'wf_123',
    };
    const response: ListAutomationRunsResponseSuccess = {
      object: 'list',
      data: [
        {
          id: 'wr_456',
          status: 'completed',
          started_at: '2024-01-01 00:00:00+00',
          completed_at: '2024-01-01 00:01:00+00',
          created_at: '2024-01-01 00:00:00+00',
        },
      ],
      has_more: false,
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    await expect(
      resend.automations.runs.list(options),
    ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "data": [
              {
                "completed_at": "2024-01-01 00:01:00+00",
                "created_at": "2024-01-01 00:00:00+00",
                "id": "wr_456",
                "started_at": "2024-01-01 00:00:00+00",
                "status": "completed",
              },
            ],
            "has_more": false,
            "object": "list",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
  });

  it('lists automation runs with pagination', async () => {
    const options: ListAutomationRunsOptions = {
      automationId: 'wf_123',
      limit: 1,
      after: 'wr_cursor',
    };
    const response: ListAutomationRunsResponseSuccess = {
      object: 'list',
      data: [
        {
          id: 'wr_789',
          status: 'running',
          started_at: '2024-01-02 00:00:00+00',
          completed_at: null,
          created_at: '2024-01-02 00:00:00+00',
        },
      ],
      has_more: true,
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    await expect(
      resend.automations.runs.list(options),
    ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "data": [
              {
                "completed_at": null,
                "created_at": "2024-01-02 00:00:00+00",
                "id": "wr_789",
                "started_at": "2024-01-02 00:00:00+00",
                "status": "running",
              },
            ],
            "has_more": true,
            "object": "list",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
  });

  it('lists automation runs with status filter', async () => {
    const options: ListAutomationRunsOptions = {
      automationId: 'wf_123',
      status: ['running', 'failed'],
    };
    const response: ListAutomationRunsResponseSuccess = {
      object: 'list',
      data: [],
      has_more: false,
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    await resend.automations.runs.list(options);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/automations/wf_123/runs?status=running%2Cfailed',
      expect.objectContaining({
        method: 'GET',
        headers: expect.any(Headers),
      }),
    );
  });

  it('returns error', async () => {
    const options: ListAutomationRunsOptions = {
      automationId: 'wf_invalid',
    };

    mockErrorResponse(
      { name: 'not_found', message: 'Automation not found' },
      {},
    );

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.list(options);
    expect(result.error).not.toBeNull();
  });
});

describe('cancel', () => {
  it('cancels an automation run', async () => {
    const options: CancelAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };
    const response: CancelAutomationRunResponseSuccess = {
      object: 'automation_run',
      id: 'wr_456',
      status: 'cancelled',
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.cancel(options);

    expect(result.data).toEqual(response);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/automations/wf_123/runs/wr_456/cancel',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('returns error when the run already finished', async () => {
    const options: CancelAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };

    mockErrorResponse(
      { name: 'validation_error', message: 'This run has already finished.' },
      {},
    );

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.cancel(options);
    expect(result.error).toMatchObject({ name: 'validation_error' });
  });
});

describe('retry', () => {
  it('retries an automation run', async () => {
    const options: RetryAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };
    const response: RetryAutomationRunResponseSuccess = {
      object: 'automation_run',
      id: 'wr_789',
    };

    mockSuccessResponse(response, {});

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.retry(options);

    expect(result.data).toEqual(response);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/automations/wf_123/runs/wr_456/retry',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('returns error when the run cannot be retried', async () => {
    const options: RetryAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };

    mockErrorResponse(
      { name: 'validation_error', message: 'This run was already retried.' },
      {},
    );

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.retry(options);
    expect(result.error).toMatchObject({ name: 'validation_error' });
  });

  it('returns error when the team is over its run quota', async () => {
    const options: RetryAutomationRunOptions = {
      automationId: 'wf_123',
      runId: 'wr_456',
    };

    fetchMock.mockOnce(
      JSON.stringify({
        name: 'run_quota_exceeded',
        message: 'You have reached your automation run quota.',
        statusCode: 429,
      }),
      { status: 429 },
    );

    const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');
    const result = await resend.automations.runs.retry(options);
    expect(result.error).toMatchObject({
      name: 'run_quota_exceeded',
      statusCode: 429,
    });
  });
});

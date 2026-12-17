import type { RequestOptions } from '../common/interfaces/request-options.interface';
import { buildPaginationQuery } from '../common/utils/build-pagination-query';
import type { Resend } from '../resend';
import type {
  CancelAutomationRunOptions,
  CancelAutomationRunResponse,
  CancelAutomationRunResponseSuccess,
} from './interfaces/cancel-automation-run.interface';
import type {
  GetAutomationRunOptions,
  GetAutomationRunResponse,
  GetAutomationRunResponseSuccess,
} from './interfaces/get-automation-run.interface';
import type {
  ListAutomationRunsOptions,
  ListAutomationRunsResponse,
  ListAutomationRunsResponseSuccess,
} from './interfaces/list-automation-runs.interface';
import type {
  RetryAutomationRunOptions,
  RetryAutomationRunResponse,
  RetryAutomationRunResponseSuccess,
} from './interfaces/retry-automation-run.interface';

export class AutomationRuns {
  constructor(private readonly resend: Resend) {}

  async get(
    options: GetAutomationRunOptions,
    requestOptions: RequestOptions = {},
  ): Promise<GetAutomationRunResponse> {
    const data = await this.resend.get<GetAutomationRunResponseSuccess>(
      `/automations/${options.automationId}/runs/${options.runId}`,
      requestOptions,
    );
    return data;
  }

  async list(
    options: ListAutomationRunsOptions,
    requestOptions: RequestOptions = {},
  ): Promise<ListAutomationRunsResponse> {
    const queryString = buildPaginationQuery(options);
    const searchParams = new URLSearchParams(queryString);

    if (options.status) {
      const statusValue = Array.isArray(options.status)
        ? options.status.join(',')
        : options.status;
      searchParams.set('status', statusValue);
    }

    const qs = searchParams.toString();
    const url = qs
      ? `/automations/${options.automationId}/runs?${qs}`
      : `/automations/${options.automationId}/runs`;

    const data = await this.resend.get<ListAutomationRunsResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  async cancel(
    options: CancelAutomationRunOptions,
    requestOptions: RequestOptions = {},
  ): Promise<CancelAutomationRunResponse> {
    const data = await this.resend.post<CancelAutomationRunResponseSuccess>(
      `/automations/${options.automationId}/runs/${options.runId}/cancel`,
      undefined,
      requestOptions,
    );
    return data;
  }

  async retry(
    options: RetryAutomationRunOptions,
    requestOptions: RequestOptions = {},
  ): Promise<RetryAutomationRunResponse> {
    const data = await this.resend.post<RetryAutomationRunResponseSuccess>(
      `/automations/${options.automationId}/runs/${options.runId}/retry`,
      undefined,
      requestOptions,
    );
    return data;
  }
}

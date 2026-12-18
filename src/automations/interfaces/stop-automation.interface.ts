import type { RequestOptions } from '../../common/interfaces/request-options.interface';
import type { Response } from '../../interfaces';

export interface StopAutomationOptions extends RequestOptions {
  /**
   * When `true`, the automation starts no new runs and lets the runs in
   * progress finish. When omitted or `false`, the runs in progress are
   * cancelled.
   */
  drain?: boolean;
}

export interface StopAutomationResponseSuccess {
  object: 'automation';
  id: string;
  status: 'disabled' | 'draining';
}

export type StopAutomationResponse = Response<StopAutomationResponseSuccess>;

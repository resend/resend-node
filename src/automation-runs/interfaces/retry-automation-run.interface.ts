import type { Response } from '../../interfaces';

export interface RetryAutomationRunOptions {
  automationId: string;
  runId: string;
}

export interface RetryAutomationRunResponseSuccess {
  object: 'automation_run';
  id: string;
}

export type RetryAutomationRunResponse =
  Response<RetryAutomationRunResponseSuccess>;

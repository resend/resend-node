export type ConditionRule =
  | {
      type: 'rule';
      field: string;
      operator: 'eq' | 'neq';
      value: string | number | boolean | null;
    }
  | {
      type: 'rule';
      field: string;
      operator: 'gt' | 'gte' | 'lt' | 'lte';
      value: number;
    }
  | {
      type: 'rule';
      field: string;
      operator: 'contains' | 'starts_with' | 'ends_with';
      value: string;
    }
  | {
      type: 'rule';
      field: string;
      operator: 'exists' | 'is_empty';
    }
  | { type: 'and'; rules: ConditionRule[] }
  | { type: 'or'; rules: ConditionRule[] };

export type VariablePath =
  | `event.${string}`
  | `contact.${string}`
  | `wait_events.${string}`;

export interface VariableReference {
  /** Path to the data, not the template variable name. Pass fixed values directly. */
  var: VariablePath;
}

export type TemplateVariableValue =
  | string
  | number
  | boolean
  | VariableReference
  | (Record<string, string | number | boolean> & { var?: never })
  | Array<
      string | number | boolean | Record<string, string | number | boolean>
    >;

export interface TriggerStepConfig {
  eventName: string;
}

export interface DelayStepConfig {
  duration: string;
}

export interface SendEmailStepConfig {
  template: {
    id: string;
    variables?: Record<string, TemplateVariableValue>;
  };
  subject?: string;
  from?: string;
  replyTo?: string;
  topicId?: string;
}

export interface WaitForEventStepConfig {
  eventName: string;
  timeout?: string;
  filterRule?: ConditionRule;
}

export type ConditionStepConfig = ConditionRule;

export interface ContactUpdateStepConfig {
  firstName?: string | null | VariableReference;
  lastName?: string | null | VariableReference;
  unsubscribed?: boolean | VariableReference;
  properties?: Record<
    string,
    string | number | boolean | null | VariableReference
  >;
}

declare const emptyConfig: unique symbol;

export type ContactDeleteStepConfig = { [emptyConfig]?: never };

export interface AddToSegmentStepConfig {
  segmentId: string;
}

export type SkipRepeatsStepConfig =
  | { skip: 'always' }
  | { skip: 'for'; duration: string };

export interface TopicUpdateStepConfig {
  topicId: string;
  subscription: 'opt_in' | 'opt_out';
}

export type AutomationStep =
  | { key: string; type: 'trigger'; config: TriggerStepConfig }
  | { key: string; type: 'delay'; config: DelayStepConfig }
  | { key: string; type: 'send_email'; config: SendEmailStepConfig }
  | { key: string; type: 'wait_for_event'; config: WaitForEventStepConfig }
  | { key: string; type: 'condition'; config: ConditionStepConfig }
  | { key: string; type: 'contact_update'; config: ContactUpdateStepConfig }
  | { key: string; type: 'contact_delete'; config: ContactDeleteStepConfig }
  | { key: string; type: 'add_to_segment'; config: AddToSegmentStepConfig }
  | { key: string; type: 'skip_repeats'; config: SkipRepeatsStepConfig }
  | { key: string; type: 'topic_update'; config: TopicUpdateStepConfig };

export type AutomationConnectionType =
  | 'default'
  | 'condition_met'
  | 'condition_not_met'
  | 'timeout'
  | 'event_received';

export interface AutomationConnection {
  from: string;
  to: string;
  type?: AutomationConnectionType;
}

export type AutomationStepType = AutomationStep['type'];

export interface AutomationResponseStep {
  key: string;
  type: AutomationStepType;
  config: Record<string, unknown>;
}

export interface AutomationResponseConnection {
  from: string;
  to: string;
  type: AutomationConnectionType;
}

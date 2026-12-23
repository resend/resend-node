import type { AutomationStep } from '../../automations/interfaces/automation-step.interface';
import type { CreateAutomationOptions } from '../../automations/interfaces/create-automation-options.interface';
import type { SendEventOptions } from '../../events/interfaces/send-event.interface';
import {
  parseAutomationToApiOptions,
  parseEventToApiOptions,
} from './parse-automation-to-api-options';

describe('parseAutomationToApiOptions', () => {
  it('converts full payload with all step types from camelCase to snake_case', () => {
    const automation: CreateAutomationOptions = {
      name: 'Welcome Automation',
      status: 'enabled',
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          config: { eventName: 'user.signed_up' },
        },
        {
          key: 'delay_1',
          type: 'delay',
          config: { duration: '1 hour' },
        },
        {
          key: 'send_1',
          type: 'send_email',
          config: {
            template: {
              id: 'tmpl_123',
              variables: { userName: { var: 'contact.name' } },
            },
            subject: 'Welcome!',
            from: 'hello@example.com',
            replyTo: 'support@example.com',
          },
        },
        {
          key: 'wait_1',
          type: 'wait_for_event',
          config: {
            eventName: 'user.confirmed',
            timeout: '1 day',
            filterRule: {
              type: 'rule',
              field: 'status',
              operator: 'eq',
              value: 'confirmed',
            },
          },
        },
        {
          key: 'cond_1',
          type: 'condition',
          config: {
            type: 'rule',
            field: 'plan',
            operator: 'eq',
            value: 'pro',
          },
        },
        {
          key: 'update_1',
          type: 'contact_update',
          config: {
            firstName: 'Jane',
            lastName: { var: 'event.last_name' },
            unsubscribed: false,
            properties: { plan: 'pro' },
          },
        },
        {
          key: 'delete_1',
          type: 'contact_delete',
          config: {},
        },
        {
          key: 'segment_1',
          type: 'add_to_segment',
          config: { segmentId: 'seg_abc123' },
        },
        {
          key: 'once_1',
          type: 'skip_repeats',
          config: { skip: 'always' },
        },
        {
          key: 'once_2',
          type: 'skip_repeats',
          config: { skip: 'for', duration: '30 days' },
        },
        {
          key: 'topic_1',
          type: 'topic_update',
          config: { topicId: 'topic_123', subscription: 'opt_in' },
        },
      ],
      connections: [
        { from: 'trigger_1', to: 'delay_1' },
        { from: 'delay_1', to: 'send_1', type: 'default' },
        { from: 'send_1', to: 'wait_1' },
        { from: 'wait_1', to: 'cond_1', type: 'event_received' },
      ],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions).toEqual({
      name: 'Welcome Automation',
      status: 'enabled',
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          config: { event_name: 'user.signed_up' },
        },
        {
          key: 'delay_1',
          type: 'delay',
          config: { duration: '1 hour' },
        },
        {
          key: 'send_1',
          type: 'send_email',
          config: {
            template: {
              id: 'tmpl_123',
              variables: { userName: { var: 'contact.name' } },
            },
            subject: 'Welcome!',
            from: 'hello@example.com',
            reply_to: 'support@example.com',
          },
        },
        {
          key: 'wait_1',
          type: 'wait_for_event',
          config: {
            event_name: 'user.confirmed',
            timeout: '1 day',
            filter_rule: {
              type: 'rule',
              field: 'status',
              operator: 'eq',
              value: 'confirmed',
            },
          },
        },
        {
          key: 'cond_1',
          type: 'condition',
          config: {
            type: 'rule',
            field: 'plan',
            operator: 'eq',
            value: 'pro',
          },
        },
        {
          key: 'update_1',
          type: 'contact_update',
          config: {
            first_name: 'Jane',
            last_name: { var: 'event.last_name' },
            unsubscribed: false,
            properties: { plan: 'pro' },
          },
        },
        {
          key: 'delete_1',
          type: 'contact_delete',
          config: {},
        },
        {
          key: 'segment_1',
          type: 'add_to_segment',
          config: { segment_id: 'seg_abc123' },
        },
        {
          key: 'once_1',
          type: 'skip_repeats',
          config: { skip: 'always' },
        },
        {
          key: 'once_2',
          type: 'skip_repeats',
          config: { skip: 'for', duration: '30 days' },
        },
        {
          key: 'topic_1',
          type: 'topic_update',
          config: { topic_id: 'topic_123', subscription: 'opt_in' },
        },
      ],
      connections: [
        { from: 'trigger_1', to: 'delay_1', type: undefined },
        { from: 'delay_1', to: 'send_1', type: 'default' },
        { from: 'send_1', to: 'wait_1', type: undefined },
        { from: 'wait_1', to: 'cond_1', type: 'event_received' },
      ],
    });
  });

  it('converts connection type field', () => {
    const automation: CreateAutomationOptions = {
      name: 'Edge Test',
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          config: { eventName: 'test.event' },
        },
      ],
      connections: [
        { from: 'trigger_1', to: 'step_2', type: 'condition_met' },
        { from: 'trigger_1', to: 'step_3', type: 'condition_not_met' },
        { from: 'step_2', to: 'step_4', type: 'timeout' },
      ],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions.connections).toEqual([
      { from: 'trigger_1', to: 'step_2', type: 'condition_met' },
      { from: 'trigger_1', to: 'step_3', type: 'condition_not_met' },
      { from: 'step_2', to: 'step_4', type: 'timeout' },
    ]);
  });

  it('converts send_email topicId to topic_id', () => {
    const automation: CreateAutomationOptions = {
      name: 'Topic Automation',
      steps: [
        {
          key: 'send_1',
          type: 'send_email',
          config: {
            template: { id: 'tmpl_123' },
            topicId: 'b6d24b8e-af0b-4c3c-be0c-359bbd97381e',
          },
        },
      ],
      connections: [],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions.steps).toEqual([
      {
        key: 'send_1',
        type: 'send_email',
        config: {
          template: { id: 'tmpl_123' },
          topic_id: 'b6d24b8e-af0b-4c3c-be0c-359bbd97381e',
        },
      },
    ]);
  });

  it('converts topic_update topicId to topic_id', () => {
    const automation: CreateAutomationOptions = {
      name: 'Topic Update Automation',
      steps: [
        {
          key: 'topic_1',
          type: 'topic_update',
          config: { topicId: 'topic_123', subscription: 'opt_out' },
        },
      ],
      connections: [],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions.steps).toEqual([
      {
        key: 'topic_1',
        type: 'topic_update',
        config: { topic_id: 'topic_123', subscription: 'opt_out' },
      },
    ]);
  });

  it('keeps snake_case config fields', () => {
    const steps = [
      {
        key: 'trigger_1',
        type: 'trigger',
        config: { event_name: 'user.signed_up' },
      },
      {
        key: 'send_1',
        type: 'send_email',
        config: {
          template: { id: 'tmpl_123' },
          reply_to: 'support@example.com',
          topic_id: 'topic_123',
        },
      },
      {
        key: 'wait_1',
        type: 'wait_for_event',
        config: {
          event_name: 'user.confirmed',
          filter_rule: {
            type: 'rule',
            field: 'status',
            operator: 'eq',
            value: 'confirmed',
          },
        },
      },
      {
        key: 'update_1',
        type: 'contact_update',
        config: { first_name: 'Jane', last_name: null },
      },
      {
        key: 'segment_1',
        type: 'add_to_segment',
        config: { segment_id: 'seg_123' },
      },
      {
        key: 'topic_1',
        type: 'topic_update',
        config: { topic_id: 'topic_123', subscription: 'opt_in' },
      },
    ];

    const apiOptions = parseAutomationToApiOptions({
      name: 'Snake Case Automation',
      steps: steps as unknown as AutomationStep[],
      connections: [],
    });

    expect(apiOptions.steps).toEqual(steps);
  });

  it('prefers the camelCase field when both casings are set', () => {
    const step = {
      key: 'send_1',
      type: 'send_email',
      config: {
        template: { id: 'tmpl_123' },
        topicId: 'topic_camel',
        topic_id: 'topic_snake',
      },
    } as unknown as AutomationStep;

    const apiOptions = parseAutomationToApiOptions({
      name: 'Topic Automation',
      steps: [step],
      connections: [],
    });

    expect(apiOptions.steps).toStrictEqual([
      {
        key: 'send_1',
        type: 'send_email',
        config: {
          template: { id: 'tmpl_123' },
          topic_id: 'topic_camel',
        },
      },
    ]);
  });

  it('keeps the snake_case field when the camelCase one is undefined', () => {
    const step = {
      key: 'send_1',
      type: 'send_email',
      config: {
        template: { id: 'tmpl_123' },
        topicId: undefined,
        topic_id: 'topic_snake',
      },
    } as unknown as AutomationStep;

    const apiOptions = parseAutomationToApiOptions({
      name: 'Topic Automation',
      steps: [step],
      connections: [],
    });

    expect(apiOptions.steps).toStrictEqual([
      {
        key: 'send_1',
        type: 'send_email',
        config: {
          template: { id: 'tmpl_123' },
          topic_id: 'topic_snake',
        },
      },
    ]);
  });

  it('forwards unrecognized config fields', () => {
    const step = {
      key: 'topic_1',
      type: 'topic_update',
      config: { topicID: 'topic_123', subscription: 'opt_in' },
    };

    const apiOptions = parseAutomationToApiOptions({
      name: 'Topic Update Automation',
      steps: [step as unknown as AutomationStep],
      connections: [],
    });

    expect(apiOptions.steps).toStrictEqual([step]);
  });

  it('passes steps with an unknown type through unchanged', () => {
    const unknownStep = {
      key: 'future_1',
      type: 'future_step',
      config: { some_id: 'id_123', mode: 'once' },
    } as unknown as AutomationStep;
    const automation: CreateAutomationOptions = {
      name: 'Unknown Step Automation',
      steps: [unknownStep],
      connections: [],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions.steps).toEqual([
      {
        key: 'future_1',
        type: 'future_step',
        config: { some_id: 'id_123', mode: 'once' },
      },
    ]);
  });

  it('handles minimal payload with only required fields', () => {
    const automation: CreateAutomationOptions = {
      name: 'Minimal Automation',
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          config: { eventName: 'test.event' },
        },
      ],
      connections: [{ from: 'trigger_1', to: 'step_2' }],
    };

    const apiOptions = parseAutomationToApiOptions(automation);

    expect(apiOptions).toEqual({
      name: 'Minimal Automation',
      status: undefined,
      steps: [
        {
          key: 'trigger_1',
          type: 'trigger',
          config: { event_name: 'test.event' },
        },
      ],
      connections: [{ from: 'trigger_1', to: 'step_2', type: undefined }],
    });
  });
});

describe('parseEventToApiOptions', () => {
  it('converts contactId to contact_id', () => {
    const event: SendEventOptions = {
      event: 'user.signed_up',
      contactId: 'contact_abc123',
      payload: { plan: 'pro' },
    };

    const apiOptions = parseEventToApiOptions(event);

    expect(apiOptions).toEqual({
      event: 'user.signed_up',
      contact_id: 'contact_abc123',
      email: undefined,
      payload: { plan: 'pro' },
    });
  });

  it('passes email through without conversion', () => {
    const event: SendEventOptions = {
      event: 'user.signed_up',
      email: 'user@example.com',
      payload: { source: 'website' },
    };

    const apiOptions = parseEventToApiOptions(event);

    expect(apiOptions).toEqual({
      event: 'user.signed_up',
      contact_id: undefined,
      email: 'user@example.com',
      payload: { source: 'website' },
    });
  });
});

import type {
  AutomationStep,
  ContactUpdateStepConfig,
  SendEmailStepConfig,
  TemplateVariableValue,
} from './automation-step.interface';

describe('automation step variable references', () => {
  it('accepts paths that start with event., contact. or wait_events.', () => {
    const values: TemplateVariableValue[] = [
      { var: 'event.firstName' },
      { var: 'contact.first_name' },
      { var: 'wait_events.user.verified.first_name' },
      'Ana',
      { plan: 'pro' },
      ['a', 'b'],
    ];

    expect(values).toHaveLength(6);
  });

  it('rejects bare names, other prefixes and extra keys in send_email variables', () => {
    const config: SendEmailStepConfig = {
      template: {
        id: 'template-id',
        variables: {
          // @ts-expect-error
          bare: { var: 'firstName' },
          // @ts-expect-error
          payload: { var: 'payload.x' },
          // @ts-expect-error
          fallback: { var: 'event.firstName', fallback: 'there' },
          valid: { var: 'event.firstName' },
        },
      },
    };

    expect(config.template.variables).toBeDefined();
  });

  it('rejects bare names, other prefixes and extra keys in contact_update fields', () => {
    const config: ContactUpdateStepConfig = {
      // @ts-expect-error
      firstName: { var: 'firstName' },
      // @ts-expect-error
      lastName: { var: 'payload.last_name' },
      // @ts-expect-error
      unsubscribed: { var: 'event.unsubscribed', fallback: false },
      properties: {
        // @ts-expect-error
        plan: { var: 'plan' },
        company: { var: 'contact.company' },
      },
    };

    expect(config.properties).toBeDefined();
  });

  it('rejects bare names inside a list of steps', () => {
    const steps: AutomationStep[] = [
      {
        key: 'email',
        type: 'send_email',
        config: {
          template: {
            id: 'template-id',
            variables: {
              // @ts-expect-error
              name: { var: 'name' },
            },
          },
        },
      },
      {
        key: 'update',
        type: 'contact_update',
        config: {
          // @ts-expect-error
          firstName: { var: 'firstName' },
        },
      },
    ];

    expect(steps).toHaveLength(2);
  });

  it('rejects config keys on contact_delete', () => {
    const steps: AutomationStep[] = [
      { key: 'delete', type: 'contact_delete', config: {} },
      {
        key: 'delete_with_config',
        type: 'contact_delete',
        config: {
          // @ts-expect-error
          firstName: 'Ana',
        },
      },
    ];

    expect(steps).toHaveLength(2);
  });

  it('accepts only the always and for shapes on skip_repeats', () => {
    const steps: AutomationStep[] = [
      { key: 'always', type: 'skip_repeats', config: { skip: 'always' } },
      {
        key: 'for',
        type: 'skip_repeats',
        config: { skip: 'for', duration: '7 days' },
      },
      {
        key: 'for_without_duration',
        type: 'skip_repeats',
        // @ts-expect-error
        config: { skip: 'for' },
      },
      {
        key: 'always_with_duration',
        type: 'skip_repeats',
        // @ts-expect-error
        config: { skip: 'always', duration: '7 days' },
      },
      {
        key: 'unknown_skip',
        type: 'skip_repeats',
        // @ts-expect-error
        config: { skip: 'never' },
      },
    ];

    expect(steps).toHaveLength(5);
  });

  it('accepts only opt_in and opt_out on topic_update', () => {
    const steps: AutomationStep[] = [
      {
        key: 'opt_in',
        type: 'topic_update',
        config: { topicId: 'topic_123', subscription: 'opt_in' },
      },
      {
        key: 'opt_out',
        type: 'topic_update',
        config: { topicId: 'topic_123', subscription: 'opt_out' },
      },
      {
        key: 'missing_topic_id',
        type: 'topic_update',
        // @ts-expect-error
        config: { subscription: 'opt_in' },
      },
      {
        key: 'missing_subscription',
        type: 'topic_update',
        // @ts-expect-error
        config: { topicId: 'topic_123' },
      },
      {
        key: 'bad_subscription',
        type: 'topic_update',
        config: {
          topicId: 'topic_123',
          // @ts-expect-error
          subscription: 'subscribed',
        },
      },
    ];

    expect(steps).toHaveLength(5);
  });

  it('rejects a plain string path', () => {
    const path: string = 'event.firstName';
    // @ts-expect-error
    const value: TemplateVariableValue = { var: path };

    expect(value).toBeDefined();
  });
});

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

  it('rejects a plain string path', () => {
    const path: string = 'event.firstName';
    // @ts-expect-error
    const value: TemplateVariableValue = { var: path };

    expect(value).toBeDefined();
  });
});

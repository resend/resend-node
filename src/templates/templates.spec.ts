import { vi } from 'vitest';
import createFetchMock from 'vitest-fetch-mock';
import type { ErrorResponse } from '../interfaces';
import { Resend } from '../resend';
import {
  mockErrorResponse,
  mockSuccessResponse,
} from '../test-utils/mock-fetch';
import type {
  CreateTemplateOptions,
  CreateTemplateResponseSuccess,
} from './interfaces/create-template-options.interface';
import type { GetTemplateResponseSuccess } from './interfaces/get-template.interface';
import type { UpdateTemplateOptions } from './interfaces/update-template.interface';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const mockRender = vi.fn();
vi.mock('@react-email/render', () => ({
  render: mockRender,
}));

const TEST_API_KEY = 're_test_api_key';
describe('Templates', () => {
  afterEach(() => {
    vi.resetAllMocks();
    fetchMock.resetMocks();
  });
  afterAll(() => fetchMocker.disableMocks());

  describe('create', () => {
    it('creates a template with minimal required fields', async () => {
      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        html: '<h1>Welcome to our platform!</h1>',
      };
      const response: CreateTemplateResponseSuccess = {
        object: 'template',
        id: '3deaccfb-f47f-440a-8875-ea14b1716b43',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);
      await expect(
        resend.templates.create(payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "3deaccfb-f47f-440a-8875-ea14b1716b43",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('creates a template with all optional fields', async () => {
      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        subject: 'Welcome to our platform',
        html: '<h1>Welcome to our platform, {{{name}}}!</h1><p>We are excited to have you join {{{company}}}.</p>',
        text: 'Welcome to our platform, {{{name}}}! We are excited to have you join {{{company}}}.',
        variables: [
          {
            key: 'name',
            fallbackValue: 'User',
            type: 'string',
          },
          {
            key: 'company',
            fallbackValue: 'Company',
            type: 'string',
          },
        ],
        alias: 'welcome-email',
        from: 'noreply@example.com',
        replyTo: ['support@example.com', 'help@example.com'],
      };
      const response: CreateTemplateResponseSuccess = {
        object: 'template',
        id: 'fd61172c-cafc-40f5-b049-b45947779a29',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);
      await expect(
        resend.templates.create(payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "fd61172c-cafc-40f5-b049-b45947779a29",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('throws error when template validation fails', async () => {
      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        html: '<h1>Welcome {{{user_email}}}!</h1>', // Uses undefined variable
        variables: [
          {
            key: 'user_name',
            type: 'string',
            fallbackValue: 'Guest',
          },
        ],
      };
      const response: ErrorResponse = {
        name: 'validation_error',
        message:
          "Variable 'user_email' is used in the template but not defined in the variables list",
        statusCode: 422,
      };

      mockErrorResponse(response);

      const resend = new Resend(TEST_API_KEY);

      const result = resend.templates.create(payload);

      await expect(result).resolves.toMatchInlineSnapshot(`
        {
          "data": null,
          "error": {
            "message": "Variable 'user_email' is used in the template but not defined in the variables list",
            "name": "validation_error",
            "statusCode": 422,
          },
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('creates template with React component', async () => {
      const mockReactComponent = {
        type: 'div',
        props: { children: 'Welcome!' },
      } as React.ReactElement;

      mockRender.mockResolvedValueOnce('<div>Welcome!</div>');

      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        react: mockReactComponent,
      };

      const response: CreateTemplateResponseSuccess = {
        object: 'template',
        id: '3deaccfb-f47f-440a-8875-ea14b1716b43',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);
      await expect(
        resend.templates.create(payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "3deaccfb-f47f-440a-8875-ea14b1716b43",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);

      expect(mockRender).toHaveBeenCalledWith(mockReactComponent);
    });

    it('creates template with React component and all optional fields', async () => {
      const mockReactComponent = {
        type: 'div',
        props: {
          children: [
            { type: 'h1', props: { children: 'Welcome {name}!' } },
            { type: 'p', props: { children: 'Welcome to {company}.' } },
          ],
        },
      } as React.ReactElement;

      mockRender.mockResolvedValueOnce(
        '<div><h1>Welcome {{{name}}}!</h1><p>Welcome to {{{company}}}.</p></div>',
      );

      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        subject: 'Welcome to our platform',
        react: mockReactComponent,
        text: 'Welcome {{{name}}}! Welcome to {{{company}}}.',
        variables: [
          {
            key: 'name',
            fallbackValue: 'User',
            type: 'string',
          },
          {
            key: 'company',
            fallbackValue: 'Company',
            type: 'string',
          },
        ],
        alias: 'welcome-email',
        from: 'noreply@example.com',
        replyTo: ['support@example.com', 'help@example.com'],
      };

      const response: CreateTemplateResponseSuccess = {
        object: 'template',
        id: 'fd61172c-cafc-40f5-b049-b45947779a29',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);
      await expect(
        resend.templates.create(payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "fd61172c-cafc-40f5-b049-b45947779a29",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);

      expect(mockRender).toHaveBeenCalledWith(mockReactComponent);
    });

    it('does not mutate payload when using React component', async () => {
      const mockReactComponent = {
        type: 'div',
        props: { children: 'Welcome!' },
      } as React.ReactElement;

      mockRender.mockResolvedValueOnce('<div>Welcome!</div>');

      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        react: mockReactComponent,
      };

      const originalPayload = { ...payload };

      const response: CreateTemplateResponseSuccess = {
        object: 'template',
        id: 'non-mutating-payload-id',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);
      await resend.templates.create(payload);

      expect(payload).toEqual(originalPayload);
    });

    it('throws error when React renderer fails to load', async () => {
      const mockReactComponent = {
        type: 'div',
        props: { children: 'Welcome!' },
      } as React.ReactElement;

      // Temporarily clear the mock implementation to simulate module load failure
      mockRender.mockImplementationOnce(() => {
        throw new Error(
          'Failed to render React component. Make sure to install `@react-email/render`',
        );
      });

      const payload: CreateTemplateOptions = {
        name: 'Welcome Email',
        react: mockReactComponent,
      };

      const resend = new Resend(TEST_API_KEY);

      await expect(resend.templates.create(payload)).rejects.toThrow(
        'Failed to render React component. Make sure to install `@react-email/render`',
      );
    });
  });

  describe('remove', () => {
    it('removes a template', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response = {
        object: 'template',
        id,
        deleted: true,
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(resend.templates.remove(id)).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "deleted": true,
            "id": "5262504e-8ed7-4fac-bd16-0d4be94bc9f2",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('returns the automations that still send the template', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response: ErrorResponse = {
        name: 'resource_in_use',
        message:
          "This template can't be deleted because published automations still send it. Enabled: c9b16d4f-ba6c-4e2e-b044-6bf4404e57fd. Remove the template from its send steps or stop it.",
        statusCode: 409,
        used_by: [
          {
            object: 'automation',
            id: 'c9b16d4f-ba6c-4e2e-b044-6bf4404e57fd',
            name: 'Welcome series',
            status: 'enabled',
          },
        ],
      };

      mockErrorResponse(response, {
        status: 409,
      });

      const resend = new Resend(TEST_API_KEY);

      const { data, error } = await resend.templates.remove(id);

      expect(data).toBeNull();
      if (error?.name !== 'resource_in_use') {
        throw new Error('Expected a resource_in_use error');
      }
      expect(error.used_by).toEqual([
        {
          object: 'automation',
          id: 'c9b16d4f-ba6c-4e2e-b044-6bf4404e57fd',
          name: 'Welcome series',
          status: 'enabled',
        },
      ]);
    });

    it('throws error when template not found', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response: ErrorResponse = {
        name: 'not_found',
        message: 'Template not found',
        statusCode: 404,
      };

      mockErrorResponse(response, {
        status: 404,
      });

      const resend = new Resend(TEST_API_KEY);

      await expect(resend.templates.remove(id)).resolves.toMatchInlineSnapshot(`
        {
          "data": null,
          "error": {
            "message": "Template not found",
            "name": "not_found",
            "statusCode": 404,
          },
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });
  });

  describe('duplicate', () => {
    it('duplicates a template', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response = {
        object: 'template',
        id: 'fd61172c-cafc-40f5-b049-b45947779a29',
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.duplicate(id),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "fd61172c-cafc-40f5-b049-b45947779a29",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('throws error when template not found', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response: ErrorResponse = {
        name: 'not_found',
        message: 'Template not found',
        statusCode: 404,
      };

      mockErrorResponse(response, {
        status: 404,
      });

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.duplicate(id),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": null,
          "error": {
            "message": "Template not found",
            "name": "not_found",
            "statusCode": 404,
          },
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });
  });

  describe('update', () => {
    it('updates a template with minimal fields', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const payload: UpdateTemplateOptions = {
        name: 'Updated Welcome Email',
      };
      const response = {
        object: 'template',
        id,
      };

      mockSuccessResponse(response);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.templates.update(id, payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "5262504e-8ed7-4fac-bd16-0d4be94bc9f2",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('updates a template with all optional fields', async () => {
      const id = 'fd61172c-cafc-40f5-b049-b45947779a29';
      const payload: UpdateTemplateOptions = {
        name: 'Updated Welcome Email',
        subject: 'Updated Welcome to our platform',
        html: '<h1>Updated Welcome to our platform, {{{name}}}!</h1><p>We are excited to have you join {{{company}}}.</p>',
        text: 'Updated Welcome to our platform, {{{name}}}! We are excited to have you join {{{company}}}.',
        variables: [
          {
            key: 'name',
            fallbackValue: 'User',
            type: 'string',
          },
          {
            key: 'company',
            type: 'string',
            fallbackValue: 'User',
          },
        ],
        alias: 'updated-welcome-email',
        from: 'updated@example.com',
        replyTo: ['updated-support@example.com'],
      };
      const response = {
        object: 'template',
        id,
      };

      mockSuccessResponse(response);

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.templates.update(id, payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "fd61172c-cafc-40f5-b049-b45947779a29",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('updates a template with React component', async () => {
      const id = 'fd61172c-cafc-40f5-b049-b45947779a29';
      const mockReactComponent = {
        type: 'div',
        props: { children: 'Updated Welcome!' },
      } as React.ReactElement;

      mockRender.mockResolvedValueOnce('<div>Updated Welcome!</div>');
      mockSuccessResponse({ object: 'template', id });

      const resend = new Resend(TEST_API_KEY);
      await resend.templates.update(id, { react: mockReactComponent });

      expect(mockRender).toHaveBeenCalledWith(mockReactComponent);
      expect(JSON.parse(fetchMock.mock.calls[0][1]?.body as string)).toEqual({
        html: '<div>Updated Welcome!</div>',
      });
    });

    it('throws error when template not found', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const payload: UpdateTemplateOptions = {
        name: 'Updated Welcome Email',
      };
      const response: ErrorResponse = {
        name: 'not_found',
        message: 'Template not found',
        statusCode: 404,
      };

      mockErrorResponse(response, {
        status: 404,
        headers: {},
      });

      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await expect(
        resend.templates.update(id, payload),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": null,
          "error": {
            "message": "Template not found",
            "name": "not_found",
            "statusCode": 404,
          },
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });
  });

  describe('get', () => {
    describe('when template not found', () => {
      it('returns error', async () => {
        const response: ErrorResponse = {
          name: 'not_found',
          message: 'Template not found',
          statusCode: 404,
        };

        mockErrorResponse(response, {
          status: 404,
        });

        const resend = new Resend(TEST_API_KEY);

        await expect(
          resend.templates.get('non-existent-id'),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": null,
            "error": {
              "message": "Template not found",
              "name": "not_found",
              "statusCode": 404,
            },
            "headers": {
              "content-type": "application/json",
            },
          }
        `);
      });
    });

    it('get template', async () => {
      const response: GetTemplateResponseSuccess = {
        object: 'template',
        id: 'fd61172c-cafc-40f5-b049-b45947779a29',
        name: 'Welcome Email',
        created_at: '2025-08-19 19:28:27.947052+00',
        updated_at: '2025-08-19 19:28:27.947052+00',
        html: '<h1>Welcome!</h1>',
        text: 'Welcome!',
        subject: 'Welcome to our platform',
        status: 'published',
        alias: 'welcome-email',
        from: 'noreply@example.com',
        reply_to: ['support@example.com'],
        published_at: '2025-08-19 19:28:27.947052+00',
        has_unpublished_versions: false,
        current_version_id: 'ver_123456',
        variables: [
          {
            key: 'name',
            type: 'string',
            fallback_value: 'User',
            created_at: '2025-08-19 19:28:27.947052+00',
            updated_at: '2025-08-19 19:28:27.947052+00',
          },
        ],
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.get('fd61172c-cafc-40f5-b049-b45947779a29'),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "alias": "welcome-email",
            "created_at": "2025-08-19 19:28:27.947052+00",
            "current_version_id": "ver_123456",
            "from": "noreply@example.com",
            "has_unpublished_versions": false,
            "html": "<h1>Welcome!</h1>",
            "id": "fd61172c-cafc-40f5-b049-b45947779a29",
            "name": "Welcome Email",
            "object": "template",
            "published_at": "2025-08-19 19:28:27.947052+00",
            "reply_to": [
              "support@example.com",
            ],
            "status": "published",
            "subject": "Welcome to our platform",
            "text": "Welcome!",
            "updated_at": "2025-08-19 19:28:27.947052+00",
            "variables": [
              {
                "created_at": "2025-08-19 19:28:27.947052+00",
                "fallback_value": "User",
                "key": "name",
                "type": "string",
                "updated_at": "2025-08-19 19:28:27.947052+00",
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
  });

  describe('publish', () => {
    it('publishes a template', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response = {
        object: 'template',
        id,
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.publish(id),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "id": "5262504e-8ed7-4fac-bd16-0d4be94bc9f2",
            "object": "template",
          },
          "error": null,
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    it('throws error when template not found', async () => {
      const id = '5262504e-8ed7-4fac-bd16-0d4be94bc9f2';
      const response: ErrorResponse = {
        name: 'not_found',
        message: 'Template not found',
        statusCode: 404,
      };

      mockErrorResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.publish(id),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": null,
          "error": {
            "message": "Template not found",
            "name": "not_found",
            "statusCode": 404,
          },
          "headers": {
            "content-type": "application/json",
          },
        }
      `);
    });

    describe.each([
      'create',
      'duplicate',
    ] as const)('chaining after a failed %s', (operation) => {
      it('preserves the failed request response headers without publishing', async () => {
        const error: ErrorResponse = {
          name: 'rate_limit_exceeded',
          message: 'Too many requests',
          statusCode: 429,
        };
        const headers = {
          'content-type': 'application/json',
          'retry-after': '60',
          'x-request-id': 'initial-request',
        };
        mockErrorResponse(error, { status: 429, headers });

        const resend = new Resend(TEST_API_KEY);
        const request =
          operation === 'create'
            ? resend.templates.create({ name: 'Welcome', html: '<p>Hi</p>' })
            : resend.templates.duplicate('original-template-id');
        const initialResponse = await request;

        expect(initialResponse).toEqual({ data: null, error, headers });
        await expect(request.publish()).resolves.toEqual(initialResponse);
        expect(fetchMock).toHaveBeenCalledTimes(1);
      });

      it('keeps null headers for transport failures without publishing', async () => {
        fetchMock.mockRejectOnce(new Error('Network failure'));

        const resend = new Resend(TEST_API_KEY);
        const request =
          operation === 'create'
            ? resend.templates.create({ name: 'Welcome', html: '<p>Hi</p>' })
            : resend.templates.duplicate('original-template-id');

        await expect(request.publish()).resolves.toEqual({
          data: null,
          error: {
            name: 'application_error',
            statusCode: null,
            message: 'Unable to fetch data. The request could not be resolved.',
          },
          headers: null,
        });
        expect(fetchMock).toHaveBeenCalledTimes(1);
      });
    });

    describe('chaining with create', () => {
      it('chains create().publish() successfully', async () => {
        const createResponse = {
          object: 'template',
          id: 'fd61172c-cafc-40f5-b049-b45947779a29',
        };

        const publishResponse = {
          object: 'template',
          id: 'fd61172c-cafc-40f5-b049-b45947779a29',
        };

        // Mock create request
        fetchMock.mockOnceIf(
          (req) =>
            req.url.includes('/templates') && !req.url.includes('publish'),
          JSON.stringify(createResponse),
          {
            status: 200,
            headers: {
              'content-type': 'application/json',
              'x-request-id': 'create-request',
            },
          },
        );

        // Mock publish request
        fetchMock.mockOnceIf(
          (req) =>
            req.url.includes('/templates') && req.url.includes('publish'),
          JSON.stringify(publishResponse),
          {
            status: 200,
            headers: {
              'content-type': 'application/json',
              'x-request-id': 'publish-request',
            },
          },
        );

        const resend = new Resend(TEST_API_KEY);

        await expect(
          resend.templates
            .create({
              name: 'Welcome Email',
              html: '<h1>Welcome!</h1>',
            })
            .publish(),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "id": "fd61172c-cafc-40f5-b049-b45947779a29",
              "object": "template",
            },
            "error": null,
            "headers": {
              "content-type": "application/json",
              "x-request-id": "publish-request",
            },
          }
        `);
      });
    });

    describe('chaining with duplicate', () => {
      it('chains duplicate().publish() successfully', async () => {
        const duplicateResponse = {
          object: 'template',
          id: 'new-template-id-123',
        };

        const publishResponse = {
          object: 'template',
          id: 'new-template-id-123',
        };

        // Mock duplicate request
        fetchMock.mockOnceIf(
          (req) => req.url.includes('/duplicate'),
          JSON.stringify(duplicateResponse),
          {
            status: 200,
            headers: {
              'content-type': 'application/json',
              'x-request-id': 'duplicate-request',
            },
          },
        );

        // Mock publish request
        fetchMock.mockOnceIf(
          (req) => req.url.includes('/publish'),
          JSON.stringify(publishResponse),
          {
            status: 200,
            headers: {
              'content-type': 'application/json',
              'x-request-id': 'publish-request',
            },
          },
        );

        const resend = new Resend(TEST_API_KEY);

        await expect(
          resend.templates.duplicate('original-template-id').publish(),
        ).resolves.toMatchInlineSnapshot(`
          {
            "data": {
              "id": "new-template-id-123",
              "object": "template",
            },
            "error": null,
            "headers": {
              "content-type": "application/json",
              "x-request-id": "publish-request",
            },
          }
        `);
      });
    });
  });

  describe('list', () => {
    it('lists templates without pagination options', async () => {
      const response = {
        object: 'list',
        has_more: false,
        data: [
          {
            id: 'fd61172c-cafc-40f5-b049-b45947779a29',
            name: 'Welcome Email',
            created_at: '2023-04-07 23:13:52.669661+00',
            updated_at: '2023-04-07 23:13:52.669661+00',
            status: 'published',
            alias: 'welcome-email',
            published_at: '2023-04-07 23:13:52.669661+00',
          },
          {
            id: 'b6d24b8e-af0b-4c3c-be0c-359bbd97381e',
            name: 'Newsletter Template',
            created_at: '2023-04-06 20:10:30.417116+00',
            updated_at: '2023-04-06 20:10:30.417116+00',
            status: 'draft',
            alias: 'newsletter',
            published_at: null,
          },
        ],
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(resend.templates.list()).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "data": [
              {
                "alias": "welcome-email",
                "created_at": "2023-04-07 23:13:52.669661+00",
                "id": "fd61172c-cafc-40f5-b049-b45947779a29",
                "name": "Welcome Email",
                "published_at": "2023-04-07 23:13:52.669661+00",
                "status": "published",
                "updated_at": "2023-04-07 23:13:52.669661+00",
              },
              {
                "alias": "newsletter",
                "created_at": "2023-04-06 20:10:30.417116+00",
                "id": "b6d24b8e-af0b-4c3c-be0c-359bbd97381e",
                "name": "Newsletter Template",
                "published_at": null,
                "status": "draft",
                "updated_at": "2023-04-06 20:10:30.417116+00",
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

      // Verify the request was made without query parameters
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/^https?:\/\/[^/]+\/templates$/),
        expect.objectContaining({
          method: 'GET',
        }),
      );
    });

    it('lists templates with pagination options', async () => {
      const response = {
        object: 'list',
        has_more: true,
        data: [
          {
            id: 'fd61172c-cafc-40f5-b049-b45947779a29',
            name: 'Welcome Email',
            created_at: '2023-04-07 23:13:52.669661+00',
            updated_at: '2023-04-07 23:13:52.669661+00',
            status: 'published',
            alias: 'welcome-email',
            published_at: '2023-04-07 23:13:52.669661+00',
          },
        ],
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      await expect(
        resend.templates.list({
          before: 'cursor123',
          limit: 10,
        }),
      ).resolves.toMatchInlineSnapshot(`
        {
          "data": {
            "data": [
              {
                "alias": "welcome-email",
                "created_at": "2023-04-07 23:13:52.669661+00",
                "id": "fd61172c-cafc-40f5-b049-b45947779a29",
                "name": "Welcome Email",
                "published_at": "2023-04-07 23:13:52.669661+00",
                "status": "published",
                "updated_at": "2023-04-07 23:13:52.669661+00",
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

      // Verify the request was made with correct query parameters
      const [url] = fetchMock.mock.calls[0];
      const parsedUrl = new URL(url as string);

      expect(parsedUrl.pathname).toBe('/templates');
      expect(parsedUrl.searchParams.get('before')).toBe('cursor123');
      expect(parsedUrl.searchParams.get('limit')).toBe('10');
    });

    it('handles all pagination options', async () => {
      const response = {
        object: 'list',
        has_more: false,
        data: [],
      };

      mockSuccessResponse(response);

      const resend = new Resend(TEST_API_KEY);

      // Test before and limit together
      await resend.templates.list({
        before: 'cursor1',
        limit: 25,
      });

      // Verify before and limit pagination parameters are included
      const [firstUrl] = fetchMock.mock.calls[0];
      const firstParsedUrl = new URL(firstUrl as string);

      expect(firstParsedUrl.pathname).toBe('/templates');
      expect(firstParsedUrl.searchParams.get('before')).toBe('cursor1');
      expect(firstParsedUrl.searchParams.get('limit')).toBe('25');

      // Test after and limit together
      await resend.templates.list({
        after: 'cursor2',
        limit: 25,
      });

      // Verify after and limit pagination parameters are included
      const [secondUrl] = fetchMock.mock.calls[1];
      const secondParsedUrl = new URL(secondUrl as string);

      expect(secondParsedUrl.pathname).toBe('/templates');
      expect(secondParsedUrl.searchParams.get('after')).toBe('cursor2');
      expect(secondParsedUrl.searchParams.get('limit')).toBe('25');
    });
  });
});

import createFetchMock from 'vitest-fetch-mock';
import type { ErrorResponse } from '../../interfaces';
import { Resend } from '../../resend';
import type {
  ForwardReceivingEmailResponseSuccess,
  GetReceivingEmailResponseSuccess,
  ListReceivingEmailsResponseSuccess,
} from './interfaces';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

describe('Receiving', () => {
  afterEach(() => {
    fetchMock.resetMocks();
    vi.unstubAllGlobals();
  });

  describe('get', () => {
    describe('when inbound email not found', () => {
      it('returns error', async () => {
        const response: ErrorResponse = {
          name: 'not_found',
          message: 'Email not found',
          statusCode: 404,
        };

        fetchMock.mockOnce(JSON.stringify(response), {
          status: 404,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = resend.emails.receiving.get(
          '61cda979-919d-4b9d-9638-c148b93ff410',
        );

        await expect(result).resolves.toMatchInlineSnapshot(`
          {
            "data": null,
            "error": {
              "message": "Email not found",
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

    describe('when inbound email found', () => {
      it('returns inbound email', async () => {
        const apiResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test inbound email',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: ['cc@example.com'],
          reply_to: ['reply@example.com'],
          received_for: [],
          headers: {
            example: 'value',
          },
          raw: {
            download_url:
              'https://example.com/emails/raw/abc123?signature=xyz789',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [
            {
              id: 'att_123',
              filename: 'document.pdf',
              size: 1024,
              content_type: 'application/pdf',
              content_id: 'cid_123',
              content_disposition: 'attachment',
            },
          ],
          message_id: 'msg_123',
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = await resend.emails.receiving.get(
          '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        );

        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "attachments": [
                {
                  "content_disposition": "attachment",
                  "content_id": "cid_123",
                  "content_type": "application/pdf",
                  "filename": "document.pdf",
                  "id": "att_123",
                  "size": 1024,
                },
              ],
              "bcc": null,
              "cc": [
                "cc@example.com",
              ],
              "created_at": "2023-04-07 23:13:52.669661+00",
              "from": "sender@example.com",
              "headers": {
                "example": "value",
              },
              "html": "<p>hello world</p>",
              "id": "67d9bcdb-5a02-42d7-8da9-0d6feea18cff",
              "message_id": "msg_123",
              "object": "email",
              "raw": {
                "download_url": "https://example.com/emails/raw/abc123?signature=xyz789",
                "expires_at": "2023-04-08 00:13:52.669661+00",
              },
              "received_for": [],
              "reply_to": [
                "reply@example.com",
              ],
              "subject": "Test inbound email",
              "text": "hello world",
              "to": [
                "received@example.com",
              ],
            },
            "error": null,
            "headers": {
              "content-type": "application/json",
            },
          }
        `);
      });

      it('returns inbound email with no attachments', async () => {
        const apiResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test inbound email',
          html: null,
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: null,
          attachments: [],
          message_id: 'msg_456',
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = await resend.emails.receiving.get(
          '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        );

        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "attachments": [],
              "bcc": null,
              "cc": null,
              "created_at": "2023-04-07 23:13:52.669661+00",
              "from": "sender@example.com",
              "headers": {},
              "html": null,
              "id": "67d9bcdb-5a02-42d7-8da9-0d6feea18cff",
              "message_id": "msg_456",
              "object": "email",
              "raw": null,
              "received_for": [],
              "reply_to": null,
              "subject": "Test inbound email",
              "text": "hello world",
              "to": [
                "received@example.com",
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

    describe('query parameters', () => {
      it('supports the html_format parameter', async () => {
        const apiResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test inbound email',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: null,
          attachments: [],
          message_id: 'msg_123',
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        await resend.emails.receiving.get(
          '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          { html_format: 'cid' },
        );

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving/67d9bcdb-5a02-42d7-8da9-0d6feea18cff?html_format=cid',
        );
      });

      it('omits the query string when no options are passed', async () => {
        const apiResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test inbound email',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: null,
          attachments: [],
          message_id: 'msg_123',
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        await resend.emails.receiving.get(
          '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        );

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving/67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        );
      });
    });
  });

  describe('list', () => {
    it('exposes retry headers on a rate limit error', async () => {
      fetchMock.mockOnce(
        JSON.stringify({
          name: 'rate_limit_exceeded',
          message: 'Too many requests',
          statusCode: 429,
        }),
        { status: 429, headers: { 'retry-after': '1' } },
      );

      const result = await resend.emails.receiving.list();

      expect(result.error?.statusCode).toBe(429);
      expect(result.headers?.['retry-after']).toBe('1');
    });

    it('returns null headers on a network failure', async () => {
      fetchMock.mockRejectOnce(new TypeError('Network failure'));

      const result = await resend.emails.receiving.list();

      expect(result.error?.name).toBe('application_error');
      expect(result.headers).toBeNull();
    });

    describe('when no inbound emails found', () => {
      it('returns empty list', async () => {
        const response = {
          object: 'list' as const,
          has_more: false,
          data: [],
        };

        fetchMock.mockOnce(JSON.stringify(response), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = await resend.emails.receiving.list();

        expect(result.headers?.['content-type']).toBe('application/json');
        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "data": [],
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
    });

    describe('when inbound emails found', () => {
      it('returns list of inbound emails with transformed fields', async () => {
        const apiResponse: ListReceivingEmailsResponseSuccess = {
          object: 'list' as const,
          has_more: true,
          data: [
            {
              id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
              to: ['received@example.com'],
              from: 'sender@example.com',
              created_at: '2023-04-07 23:13:52.669661+00',
              subject: 'Test inbound email 1',
              bcc: null,
              cc: ['cc@example.com'],
              reply_to: ['reply@example.com'],
              received_for: [],
              attachments: [
                {
                  id: 'att_123',
                  filename: 'document.pdf',
                  size: 1024,
                  content_type: 'application/pdf',
                  content_id: 'cid_123',
                  content_disposition: 'attachment' as const,
                },
              ],
              message_id: 'msg_789',
            },
            {
              id: '87e9bcdb-6b03-43e8-9ea0-1e7gffa19d00',
              to: ['another@example.com'],
              from: 'sender2@example.com',
              created_at: '2023-04-08 10:20:30.123456+00',
              subject: 'Test inbound email 2',
              bcc: ['bcc@example.com'],
              cc: null,
              reply_to: null,
              received_for: [],
              attachments: [],
              message_id: 'msg_012',
            },
          ],
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = await resend.emails.receiving.list();

        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "data": [
                {
                  "attachments": [
                    {
                      "content_disposition": "attachment",
                      "content_id": "cid_123",
                      "content_type": "application/pdf",
                      "filename": "document.pdf",
                      "id": "att_123",
                      "size": 1024,
                    },
                  ],
                  "bcc": null,
                  "cc": [
                    "cc@example.com",
                  ],
                  "created_at": "2023-04-07 23:13:52.669661+00",
                  "from": "sender@example.com",
                  "id": "67d9bcdb-5a02-42d7-8da9-0d6feea18cff",
                  "message_id": "msg_789",
                  "received_for": [],
                  "reply_to": [
                    "reply@example.com",
                  ],
                  "subject": "Test inbound email 1",
                  "to": [
                    "received@example.com",
                  ],
                },
                {
                  "attachments": [],
                  "bcc": [
                    "bcc@example.com",
                  ],
                  "cc": null,
                  "created_at": "2023-04-08 10:20:30.123456+00",
                  "from": "sender2@example.com",
                  "id": "87e9bcdb-6b03-43e8-9ea0-1e7gffa19d00",
                  "message_id": "msg_012",
                  "received_for": [],
                  "reply_to": null,
                  "subject": "Test inbound email 2",
                  "to": [
                    "another@example.com",
                  ],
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

      it('supports pagination with limit parameter', async () => {
        const apiResponse = {
          object: 'list' as const,
          has_more: true,
          data: [
            {
              id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
              to: ['received@example.com'],
              from: 'sender@example.com',
              created_at: '2023-04-07 23:13:52.669661+00',
              subject: 'Test inbound email',
              bcc: null,
              cc: null,
              reply_to: null,
              attachments: [],
            },
          ],
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        await resend.emails.receiving.list({ limit: 10 });

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving?limit=10',
        );
      });

      it('supports pagination with after parameter', async () => {
        const apiResponse = {
          object: 'list' as const,
          has_more: false,
          data: [],
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        await resend.emails.receiving.list({ after: 'cursor123' });

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving?after=cursor123',
        );
      });

      it('supports pagination with before parameter', async () => {
        const apiResponse = {
          object: 'list' as const,
          has_more: false,
          data: [],
        };

        fetchMock.mockOnce(JSON.stringify(apiResponse), {
          status: 200,
          headers: {
            'content-type': 'application/json',
          },
        });

        await resend.emails.receiving.list({ before: 'cursor456' });

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving?before=cursor456',
        );
      });
    });

    describe('filters', () => {
      it('sends to, start_date and end_date with pagination', async () => {
        fetchMock.mockOnce(
          JSON.stringify({ object: 'list', has_more: false, data: [] }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );

        await resend.emails.receiving.list({
          to: ['support@acme.com', 'billing@acme.com'],
          startDate: '2026-11-01',
          endDate: '2026-11-15T12:00:00Z',
          limit: 25,
          after: 'cursor123',
        });

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving?to=support%40acme.com%2Cbilling%40acme.com&start_date=2026-11-01&end_date=2026-11-15T12%3A00%3A00Z&limit=25&after=cursor123',
        );
      });

      it('omits filters that are not set', async () => {
        fetchMock.mockOnce(
          JSON.stringify({ object: 'list', has_more: false, data: [] }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );

        await resend.emails.receiving.list({ to: ['support@acme.com'] });

        expect(fetchMock.mock.calls[0][0]).toBe(
          'https://api.resend.com/emails/receiving?to=support%40acme.com',
        );
      });
    });
  });

  describe('forward', () => {
    describe('common error handling', () => {
      it('returns error when email not found', async () => {
        const response: ErrorResponse = {
          name: 'not_found',
          message: 'Email not found',
          statusCode: 404,
        };

        fetchMock.mockOnce(JSON.stringify(response), {
          status: 404,
          headers: {
            'content-type': 'application/json',
          },
        });

        const result = await resend.emails.receiving.forward({
          emailId: '61cda979-919d-4b9d-9638-c148b93ff410',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        expect(result).toMatchInlineSnapshot(`
          {
            "data": null,
            "error": {
              "message": "Email not found",
              "name": "not_found",
              "statusCode": 404,
            },
            "headers": {
              "content-type": "application/json",
            },
          }
        `);
      });

      it('returns error when email has no raw content', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test Subject',
          html: '<p>hello</p>',
          text: 'hello',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: null,
          attachments: [],
          message_id: 'msg_123',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        const result = await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        expect(result.error).toEqual({
          name: 'validation_error',
          message: 'Raw email content is not available for this email',
          statusCode: 400,
        });
        expect(result.data).toBeNull();
      });

      it('returns error when raw email download fails', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test Subject',
          html: null,
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce('Not Found', {
          status: 404,
          headers: { 'content-type': 'text/plain' },
        });

        const result = await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        expect(result.error).toEqual({
          name: 'application_error',
          message: 'Failed to download raw email content',
          statusCode: 404,
        });
        expect(result.data).toBeNull();
      });
    });

    describe('passthrough mode (default)', () => {
      it('sends email with original content directly', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Original Subject',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        const rawEmailContent = `From: original-sender@example.com
To: received@example.com
Subject: Original Subject
Content-Type: multipart/alternative; boundary="boundary123"

--boundary123
Content-Type: text/plain; charset="UTF-8"

hello world

--boundary123
Content-Type: text/html; charset="UTF-8"

<p>hello world</p>

--boundary123--`;

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-123',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        const result = await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "id": "new-email-id-123",
            },
            "error": null,
            "headers": {
              "content-type": "application/json",
            },
          }
        `);

        const sendEmailCall = fetchMock.mock.calls[2];
        expect(sendEmailCall[0]).toBe('https://api.resend.com/emails');

        const sendEmailBody = JSON.parse(sendEmailCall[1]?.body as string);
        expect(sendEmailBody.from).toBe('sender@verified-domain.com');
        expect(sendEmailBody.to).toBe('forward@example.com');
        expect(sendEmailBody.subject).toBe('Original Subject');
        expect(sendEmailBody.text).toContain('hello world');
        expect(sendEmailBody.html).toContain('<p>hello world</p>');
        expect(sendEmailBody.attachments).toBeUndefined();
      });

      it('includes original attachments', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Email with attachment',
          html: '<p>See attached</p>',
          text: 'See attached',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [
            {
              id: 'att_123',
              filename: 'document.pdf',
              size: 1024,
              content_type: 'application/pdf',
              content_id: 'cid_123',
              content_disposition: 'attachment',
            },
          ],
          message_id: 'msg_123',
        };

        const attachmentContent =
          Buffer.from('PDF content here').toString('base64');

        const rawEmailContent = `From: original-sender@example.com
To: received@example.com
Subject: Email with attachment
Content-Type: multipart/mixed; boundary="boundary123"

--boundary123
Content-Type: text/plain; charset="UTF-8"

See attached

--boundary123
Content-Type: text/html; charset="UTF-8"

<p>See attached</p>

--boundary123
Content-Type: application/pdf; name="document.pdf"
Content-Disposition: attachment; filename="document.pdf"
Content-Transfer-Encoding: base64

${attachmentContent}

--boundary123--`;

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-456',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailCall = fetchMock.mock.calls[2];
        const sendEmailBody = JSON.parse(sendEmailCall[1]?.body as string);

        expect(sendEmailBody.attachments).toHaveLength(1);
        expect(sendEmailBody.attachments[0].filename).toBe('document.pdf');
        expect(sendEmailBody.attachments[0].content_type).toBe(
          'application/pdf',
        );
      });

      it('passes through content_id for inline attachments and strips angle brackets', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Email with inline image',
          html: '<p>See image: <img src="cid:image001@example.com"></p>',
          text: 'See image',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [
            {
              id: 'att_inline',
              filename: 'image.jpg',
              size: 2048,
              content_type: 'image/jpeg',
              content_id: '<image001@example.com>',
              content_disposition: 'inline',
            },
          ],
          message_id: 'msg_123',
        };

        const imageContent = Buffer.from('fake-image-binary-content').toString(
          'base64',
        );

        const rawEmailContent = `From: original-sender@example.com
To: received@example.com
Subject: Email with inline image
Content-Type: multipart/related; boundary="boundary123"

--boundary123
Content-Type: text/html; charset="UTF-8"

<p>See image: <img src="cid:image001@example.com"></p>

--boundary123
Content-Type: image/jpeg; name="image.jpg"
Content-Disposition: inline; filename="image.jpg"
Content-Transfer-Encoding: base64
Content-ID: <image001@example.com>

${imageContent}

--boundary123--`;

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify({ id: 'new-email-id' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailCall = fetchMock.mock.calls[2];
        const sendEmailBody = JSON.parse(sendEmailCall[1]?.body as string);

        expect(sendEmailBody.attachments).toHaveLength(1);
        expect(sendEmailBody.attachments[0].content_id).toBe(
          'image001@example.com',
        );
        expect(sendEmailBody.attachments[0].filename).toBe('image.jpg');
        expect(sendEmailBody.attachments[0].content_type).toBe('image/jpeg');
      });

      it('omits filename when an inbound attachment has no filename', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Email with unnamed inline image',
          html: '<p>See image: <img src="cid:logo@example.com"></p>',
          text: 'See image',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [
            {
              id: 'att_unnamed',
              filename: null,
              size: 128,
              content_type: 'image/png',
              content_id: '<logo@example.com>',
              content_disposition: 'inline',
            },
          ],
          message_id: 'msg_123',
        };

        const imageContent = Buffer.from('fake-png-binary-content').toString(
          'base64',
        );

        const rawEmailContent = `From: original-sender@example.com
To: received@example.com
Subject: Email with unnamed inline image
Content-Type: multipart/related; boundary="boundary123"

--boundary123
Content-Type: text/html; charset="UTF-8"

<p>See image: <img src="cid:logo@example.com"></p>

--boundary123
Content-Type: image/png
Content-Disposition: inline
Content-Transfer-Encoding: base64
Content-ID: <logo@example.com>

${imageContent}

--boundary123--`;

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify({ id: 'new-email-id' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailCall = fetchMock.mock.calls[2];
        const sendEmailBody = JSON.parse(sendEmailCall[1]?.body as string);

        expect(sendEmailBody.attachments).toHaveLength(1);
        expect('filename' in sendEmailBody.attachments[0]).toBe(false);
        expect(sendEmailBody.attachments[0].content_id).toBe(
          'logo@example.com',
        );
        expect(sendEmailBody.attachments[0].content_type).toBe('image/png');
      });

      it('handles email with no subject', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: '',
          html: null,
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        const rawEmailContent = `From: original-sender@example.com
To: received@example.com
Content-Type: text/plain; charset="UTF-8"

hello world`;

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-789',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailBody = JSON.parse(
          fetchMock.mock.calls[2][1]?.body as string,
        );
        expect(sendEmailBody.subject).toBe('(no subject)');
      });
    });

    describe('wrapped mode (passthrough: false)', () => {
      it('sends forwarded email with raw content as .eml attachment', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Original Subject',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        const rawEmailContent =
          'From: original-sender@example.com\r\nTo: received@example.com\r\nSubject: Original Subject\r\n\r\nhello world';

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-123',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        const result = await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
          passthrough: false,
          text: 'Forwarded email.',
        });

        expect(result).toMatchInlineSnapshot(`
          {
            "data": {
              "id": "new-email-id-123",
            },
            "error": null,
            "headers": {
              "content-type": "application/json",
            },
          }
        `);

        const sendEmailCall = fetchMock.mock.calls[2];
        expect(sendEmailCall[0]).toBe('https://api.resend.com/emails');

        const sendEmailBody = JSON.parse(sendEmailCall[1]?.body as string);
        expect(sendEmailBody.from).toBe('sender@verified-domain.com');
        expect(sendEmailBody.to).toBe('forward@example.com');
        expect(sendEmailBody.subject).toBe('Fwd: Original Subject');
        expect(sendEmailBody.text).toBe('Forwarded email.');
        expect(sendEmailBody.attachments).toHaveLength(1);
        expect(sendEmailBody.attachments[0].filename).toBe(
          'forwarded_message.eml',
        );
        expect(sendEmailBody.attachments[0].content_type).toBe(
          'message/rfc822',
        );
        expect(sendEmailBody.attachments[0].content).toBe(
          Buffer.from(rawEmailContent).toString('base64'),
        );
      });

      it('encodes the .eml attachment when Buffer is not available', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Original Subject',
          html: '<p>hello world</p>',
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        const rawEmailContent =
          'From: original-sender@example.com\r\nTo: received@example.com\r\nSubject: Original Subject\r\n\r\nhello world';

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-123',
        };

        // Node's fetch reads the global Buffer, so bypass fetchMock while it's stubbed
        const jsonResponse = (body: unknown) =>
          ({
            ok: true,
            headers: new Headers({ 'content-type': 'application/json' }),
            json: async () => body,
          }) as unknown as Response;

        const rawResponse = {
          ok: true,
          arrayBuffer: async () =>
            new TextEncoder().encode(rawEmailContent).buffer,
        } as unknown as Response;

        fetchMock
          .mockImplementationOnce(async () => jsonResponse(getEmailResponse))
          .mockImplementationOnce(async () => rawResponse)
          .mockImplementationOnce(async () => jsonResponse(forwardResponse));

        vi.stubGlobal('Buffer', undefined);
        const result = await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
          passthrough: false,
          text: 'Forwarded email.',
        });

        expect(result.error).toBeNull();

        const sendEmailBody = JSON.parse(
          fetchMock.mock.calls[2][1]?.body as string,
        );
        expect(sendEmailBody.attachments[0].content).toBe(
          btoa(rawEmailContent),
        );
      });

      it('includes text and html body', async () => {
        const getEmailResponse: GetReceivingEmailResponseSuccess = {
          object: 'email' as const,
          id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: ['received@example.com'],
          from: 'original-sender@example.com',
          created_at: '2023-04-07 23:13:52.669661+00',
          subject: 'Test Subject',
          html: null,
          text: 'hello world',
          bcc: null,
          cc: null,
          reply_to: null,
          received_for: [],
          headers: {},
          raw: {
            download_url: 'https://example.com/raw-email-download',
            expires_at: '2023-04-08 00:13:52.669661+00',
          },
          attachments: [],
          message_id: 'msg_123',
        };

        const rawEmailContent = 'raw email content';

        const forwardResponse: ForwardReceivingEmailResponseSuccess = {
          id: 'new-email-id-789',
        };

        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
          passthrough: false,
          text: 'Please see the forwarded email attached.',
          html: '<p>Please see the forwarded email attached.</p>',
        });

        const sendEmailBody = JSON.parse(
          fetchMock.mock.calls[2][1]?.body as string,
        );
        expect(sendEmailBody.text).toBe(
          'Please see the forwarded email attached.',
        );
        expect(sendEmailBody.html).toBe(
          '<p>Please see the forwarded email attached.</p>',
        );
      });
    });

    describe('raw email bytes', () => {
      const getEmailResponse: GetReceivingEmailResponseSuccess = {
        object: 'email' as const,
        id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        to: ['received@example.com'],
        from: 'original-sender@example.com',
        created_at: '2023-04-07 23:13:52.669661+00',
        subject: 'Caf\u00e9',
        html: null,
        text: 'caf\u00e9',
        bcc: null,
        cc: null,
        reply_to: null,
        received_for: [],
        headers: {},
        raw: {
          download_url: 'https://example.com/raw-email-download',
          expires_at: '2023-04-08 00:13:52.669661+00',
        },
        attachments: [],
        message_id: 'msg_123',
      };

      // A message with an 8-bit ISO-8859-1 body: the byte 0xE9 is not valid UTF-8.
      const latin1Message = Buffer.concat([
        Buffer.from(
          'From: original-sender@example.com\r\nTo: received@example.com\r\nSubject: Cafe\r\nContent-Type: text/plain; charset="ISO-8859-1"\r\nContent-Transfer-Encoding: 8bit\r\n\r\ncaf',
          'latin1',
        ),
        Buffer.from([0xe9]),
      ]);

      beforeEach(() => {
        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
        fetchMock.mockOnce(
          new Response(latin1Message, {
            status: 200,
            headers: { 'content-type': 'message/rfc822' },
          }),
        );
        fetchMock.mockOnce(JSON.stringify({ id: 'new-email-id' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      });

      it('decodes the charset of the original message in passthrough mode', async () => {
        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailBody = JSON.parse(
          fetchMock.mock.calls[2][1]?.body as string,
        );
        expect(sendEmailBody.text.trim()).toBe('caf\u00e9');
      });

      it('attaches the original bytes unchanged in wrapped mode', async () => {
        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
          passthrough: false,
          text: 'Forwarded message attached.',
        });

        const sendEmailBody = JSON.parse(
          fetchMock.mock.calls[2][1]?.body as string,
        );
        expect(sendEmailBody.attachments[0].content).toBe(
          latin1Message.toString('base64'),
        );
      });
    });

    describe('request options', () => {
      const getEmailResponse: GetReceivingEmailResponseSuccess = {
        object: 'email' as const,
        id: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
        to: ['received@example.com'],
        from: 'original-sender@example.com',
        created_at: '2023-04-07 23:13:52.669661+00',
        subject: 'Original Subject',
        html: '<p>hello world</p>',
        text: 'hello world',
        bcc: null,
        cc: null,
        reply_to: null,
        received_for: [],
        headers: {},
        raw: {
          download_url: 'https://example.com/raw-email-download',
          expires_at: '2023-04-08 00:13:52.669661+00',
        },
        attachments: [],
        message_id: 'msg_123',
      };

      const rawEmailContent =
        'From: original-sender@example.com\r\nTo: received@example.com\r\nSubject: Original Subject\r\n\r\nhello world';

      const forwardResponse: ForwardReceivingEmailResponseSuccess = {
        id: 'new-email-id-123',
      };

      beforeEach(() => {
        fetchMock.mockOnce(JSON.stringify(getEmailResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });

        fetchMock.mockOnce(rawEmailContent, {
          status: 200,
          headers: { 'content-type': 'message/rfc822' },
        });

        fetchMock.mockOnce(JSON.stringify(forwardResponse), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      });

      it('sends the Idempotency-Key header when idempotencyKey is provided', async () => {
        const idempotencyKey = 'forward:67d9bcdb-5a02-42d7-8da9-0d6feea18cff';

        await resend.emails.receiving.forward(
          {
            emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
            to: 'forward@example.com',
            from: 'sender@verified-domain.com',
          },
          { idempotencyKey },
        );

        const sendEmailCall = fetchMock.mock.calls[2];
        expect(sendEmailCall[0]).toBe('https://api.resend.com/emails');

        const headers = new Headers(sendEmailCall[1]?.headers);
        expect(headers.get('Idempotency-Key')).toBe(idempotencyKey);

        const getEmailCall = fetchMock.mock.calls[0];
        const getEmailHeaders = new Headers(getEmailCall[1]?.headers);
        expect(getEmailHeaders.has('Idempotency-Key')).toBe(false);
      });

      it('sends the Idempotency-Key header in wrapped mode', async () => {
        const idempotencyKey = 'forward:67d9bcdb-5a02-42d7-8da9-0d6feea18cff';

        await resend.emails.receiving.forward(
          {
            emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
            to: 'forward@example.com',
            from: 'sender@verified-domain.com',
            passthrough: false,
            text: 'Forwarded email.',
          },
          { idempotencyKey },
        );

        const sendEmailCall = fetchMock.mock.calls[2];
        expect(sendEmailCall[0]).toBe('https://api.resend.com/emails');

        const headers = new Headers(sendEmailCall[1]?.headers);
        expect(headers.get('Idempotency-Key')).toBe(idempotencyKey);
      });

      it('does not send the Idempotency-Key header when idempotencyKey is not provided', async () => {
        await resend.emails.receiving.forward({
          emailId: '67d9bcdb-5a02-42d7-8da9-0d6feea18cff',
          to: 'forward@example.com',
          from: 'sender@verified-domain.com',
        });

        const sendEmailCall = fetchMock.mock.calls[2];
        expect(sendEmailCall[0]).toBe('https://api.resend.com/emails');

        const headers = new Headers(sendEmailCall[1]?.headers);
        expect(headers.has('Idempotency-Key')).toBe(false);
      });
    });
  });
});

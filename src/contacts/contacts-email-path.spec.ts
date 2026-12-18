import createFetchMock from 'vitest-fetch-mock';
import { pathEscape } from '../common/utils/path-escape';
import { Resend } from '../resend';
import { mockSuccessResponse } from '../test-utils/mock-fetch';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const emails = [
  'sales#eu@example.com',
  'sales?eu@example.com',
  'sales%eu@example.com',
  'sales/eu@example.com',
];

const calls: Record<
  string,
  (resend: Resend, email: string) => Promise<unknown>
> = {
  get: (resend, email) => resend.contacts.get({ email }),
  'get by string': (resend, email) => resend.contacts.get(email),
  'get in audience': (resend, email) =>
    resend.contacts.get({ email, audienceId: 'aud_123' }),
  update: (resend, email) =>
    resend.contacts.update({ email, firstName: 'Ada' }),
  'update in audience': (resend, email) =>
    resend.contacts.update({ email, audienceId: 'aud_123', firstName: 'Ada' }),
  remove: (resend, email) => resend.contacts.remove({ email }),
  'remove by string': (resend, email) => resend.contacts.remove(email),
  'remove in audience': (resend, email) =>
    resend.contacts.remove({ email, audienceId: 'aud_123' }),
  'topics list': (resend, email) =>
    resend.contacts.topics.list({ email, limit: 10 }),
  'topics update': (resend, email) =>
    resend.contacts.topics.update({
      email,
      topics: [{ id: 'topic_123', subscription: 'opt_in' }],
    }),
  'segments list': (resend, email) =>
    resend.contacts.segments.list({ email, limit: 10 }),
  'segments add': (resend, email) =>
    resend.contacts.segments.add({ email, segmentId: 'seg_123' }),
  'segments remove': (resend, email) =>
    resend.contacts.segments.remove({ email, segmentId: 'seg_123' }),
};

describe('contact email identifiers in request paths', () => {
  afterEach(() => fetchMock.resetMocks());
  afterAll(() => fetchMocker.disableMocks());

  describe.each(Object.entries(calls))('%s', (_, call) => {
    it.each(
      emails,
    )('sends %s as a single escaped path segment', async (email) => {
      mockSuccessResponse({});
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await call(resend, email);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const url = new URL(fetchMock.mock.calls[0]?.[0] as string);
      expect(url.hash).toBe('');
      expect(url.searchParams.has('@example.com')).toBe(false);
      expect(url.pathname).toContain(`/contacts/${pathEscape(email)}`);
      const [, afterContacts = ''] = url.pathname.split('/contacts/');
      const [segment = ''] = afterContacts.split('/');
      expect(decodeURIComponent(segment)).toBe(email);
    });
  });
});

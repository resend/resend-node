import createFetchMock from 'vitest-fetch-mock';
import { Resend } from '../../resend';
import {
  mockErrorResponse,
  mockSuccessResponse,
} from '../../test-utils/mock-fetch';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const page = (ids: string[], hasMore: boolean) => ({
  object: 'list',
  has_more: hasMore,
  data: ids.map((id) => ({ id, name: id, created_at: '2026-01-01' })),
});

const requestedUrls = () => fetchMock.mock.calls.map(([url]) => url);

describe('list pagination', () => {
  let emitWarning: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    emitWarning = vi.spyOn(process, 'emitWarning').mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.resetMocks();
    emitWarning.mockRestore();
  });

  afterAll(() => fetchMocker.disableMocks());

  describe('deprecation warning', () => {
    it('does not warn when `limit` is passed', async () => {
      mockSuccessResponse(page(['a'], false));
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await resend.domains.list({ limit: 10 });

      expect(emitWarning).not.toHaveBeenCalled();
    });

    it('warns once per method when `limit` is missing', async () => {
      mockSuccessResponse(page(['a'], false));
      mockSuccessResponse(page(['a'], false));
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await resend.domains.list();
      await resend.domains.list({});

      expect(emitWarning).toHaveBeenCalledTimes(1);
      expect(emitWarning).toHaveBeenCalledWith(
        'Calling domains list without `limit` is deprecated. From March 9, 2027 the API requires `limit` and returns an error without it. Pass `limit` (1-100), or use resend.domains.listAll() to fetch every item. See https://resend.com/docs/api-reference/pagination',
        'DeprecationWarning',
      );
      expect(requestedUrls()).toEqual([
        'https://api.resend.com/domains',
        'https://api.resend.com/domains',
      ]);
    });

    it('warns for segment contacts but not for all contacts', async () => {
      mockSuccessResponse(page(['a'], false));
      mockSuccessResponse(page(['a'], false));
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      await resend.contacts.list();
      expect(emitWarning).not.toHaveBeenCalled();

      await resend.contacts.list({ segmentId: 'seg_1' });
      expect(emitWarning).toHaveBeenCalledTimes(1);
      expect(emitWarning.mock.calls[0][0]).toContain(
        'Calling segment contacts list without `limit` is deprecated.',
      );
    });
  });

  describe('listAll', () => {
    it('walks every page, passing the last id as `after`', async () => {
      mockSuccessResponse(page(['k1', 'k2'], true));
      mockSuccessResponse(page(['k3', 'k4'], true));
      mockSuccessResponse(page(['k5'], false));
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      const ids: string[] = [];
      for await (const apiKey of resend.apiKeys.listAll()) {
        ids.push(apiKey.id);
      }

      expect(ids).toEqual(['k1', 'k2', 'k3', 'k4', 'k5']);
      expect(requestedUrls()).toEqual([
        'https://api.resend.com/api-keys?limit=100',
        'https://api.resend.com/api-keys?limit=100&after=k2',
        'https://api.resend.com/api-keys?limit=100&after=k4',
      ]);
      expect(emitWarning).not.toHaveBeenCalled();
    });

    it('stops when `has_more` is false and uses the given limit and filters', async () => {
      mockSuccessResponse(page(['c1', 'c2'], true));
      mockSuccessResponse(page(['c3'], false));
      mockSuccessResponse(page(['never'], false));
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      const ids: string[] = [];
      for await (const contact of resend.contacts.listAll({
        segmentId: 'seg_1',
        limit: 2,
      })) {
        ids.push(contact.id);
      }

      expect(ids).toEqual(['c1', 'c2', 'c3']);
      expect(requestedUrls()).toEqual([
        'https://api.resend.com/segments/seg_1/contacts?limit=2',
        'https://api.resend.com/segments/seg_1/contacts?limit=2&after=c2',
      ]);
    });

    it('throws the API error', async () => {
      mockSuccessResponse(page(['s1'], true));
      mockErrorResponse({
        name: 'validation_error',
        message: 'Invalid',
        statusCode: 422,
      } as { name: string; message: string });
      const resend = new Resend('re_zKa4RCko_Lhm9ost2YjNCctnPjbLw8Nop');

      const ids: string[] = [];
      const error = await (async () => {
        try {
          for await (const segment of resend.segments.listAll()) {
            ids.push(segment.id);
          }
        } catch (err) {
          return err;
        }
      })();

      expect(error).toBeInstanceOf(Error);
      expect(error).toMatchObject({
        name: 'validation_error',
        message: 'Invalid',
        statusCode: 422,
      });
      expect(ids).toEqual(['s1']);
    });
  });
});

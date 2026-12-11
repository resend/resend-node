import createFetchMock from 'vitest-fetch-mock';
import { Resend } from '../../resend';
import { mockSuccessResponse } from '../../test-utils/mock-fetch';

const fetchMocker = createFetchMock(vi);
fetchMocker.enableMocks();

const page = (ids: string[], hasMore: boolean) => ({
  object: 'list',
  has_more: hasMore,
  data: ids.map((id) => ({ id, name: id, created_at: '2026-01-01' })),
});

const requestedUrls = () => fetchMock.mock.calls.map(([url]) => url);

describe('list without limit', () => {
  let emitWarning: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    emitWarning = vi.spyOn(process, 'emitWarning').mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.resetMocks();
    emitWarning.mockRestore();
  });

  afterAll(() => fetchMocker.disableMocks());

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
      'From March 9, 2027, calling domains list without `limit` returns only the first 100 items (check `has_more`) instead of every item. Pass `limit` and page with `after`. See https://resend.com/docs/api-reference/pagination',
      'ResendWarning',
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
      'calling segment contacts list without `limit`',
    );
  });
});

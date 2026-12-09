import type { RequestOptions } from '../common/interfaces/request-options.interface';
import { buildPaginationUrl } from '../common/utils/build-pagination-query';
import { paginate, warnListWithoutLimit } from '../common/utils/paginate';
import type { Resend } from '../resend';
import type {
  CreateSegmentOptions,
  CreateSegmentRequestOptions,
  CreateSegmentResponse,
  CreateSegmentResponseSuccess,
} from './interfaces/create-segment-options.interface';
import type {
  GetSegmentResponse,
  GetSegmentResponseSuccess,
} from './interfaces/get-segment.interface';
import type {
  ListSegmentsOptions,
  ListSegmentsResponse,
  ListSegmentsResponseSuccess,
} from './interfaces/list-segments.interface';
import type {
  RemoveSegmentResponse,
  RemoveSegmentResponseSuccess,
} from './interfaces/remove-segment.interface';
import type {
  UpdateSegmentOptions,
  UpdateSegmentResponse,
  UpdateSegmentResponseSuccess,
} from './interfaces/update-segment.interface';

export class Segments {
  constructor(private readonly resend: Resend) {}

  async create(
    payload: CreateSegmentOptions,
    requestOptions: CreateSegmentRequestOptions = {},
  ): Promise<CreateSegmentResponse> {
    const data = await this.resend.post<CreateSegmentResponseSuccess>(
      '/segments',
      payload,
      requestOptions,
    );
    return data;
  }

  /**
   * @deprecated Calling `list` without `limit` is deprecated. From March 9, 2027 the API requires `limit` and returns an error without it. Pass `limit` (1-100), or use `listAll` to fetch every item.
   */
  async list(
    options?: undefined,
    requestOptions?: RequestOptions,
  ): Promise<ListSegmentsResponse>;
  async list(
    options?: ListSegmentsOptions,
    requestOptions?: RequestOptions,
  ): Promise<ListSegmentsResponse>;
  async list(
    options: ListSegmentsOptions = {},
    requestOptions: RequestOptions = {},
  ): Promise<ListSegmentsResponse> {
    warnListWithoutLimit('segments', 'resend.segments.listAll()', options);
    const url = buildPaginationUrl('/segments', options);

    const data = await this.resend.get<ListSegmentsResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  listAll(
    options: Omit<ListSegmentsOptions, 'after' | 'before'> = {},
    requestOptions: RequestOptions = {},
  ): AsyncGenerator<
    ListSegmentsResponseSuccess['data'][number],
    void,
    undefined
  > {
    return paginate(
      (page) => this.list({ ...options, ...page }, requestOptions),
      options.limit,
    );
  }

  async get(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<GetSegmentResponse> {
    const data = await this.resend.get<GetSegmentResponseSuccess>(
      `/segments/${id}`,
      requestOptions,
    );
    return data;
  }

  async update(
    id: string,
    payload: UpdateSegmentOptions,
    requestOptions: RequestOptions = {},
  ): Promise<UpdateSegmentResponse> {
    const data = await this.resend.patch<UpdateSegmentResponseSuccess>(
      `/segments/${id}`,
      payload,
      requestOptions,
    );
    return data;
  }

  async remove(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<RemoveSegmentResponse> {
    const data = await this.resend.delete<RemoveSegmentResponseSuccess>(
      `/segments/${id}`,
      undefined,
      requestOptions,
    );
    return data;
  }
}

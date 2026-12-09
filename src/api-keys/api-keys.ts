import type { RequestOptions } from '../common/interfaces/request-options.interface';
import { buildPaginationUrl } from '../common/utils/build-pagination-query';
import { paginate, warnListWithoutLimit } from '../common/utils/paginate';
import type { Resend } from '../resend';
import type {
  CreateApiKeyOptions,
  CreateApiKeyRequestOptions,
  CreateApiKeyResponse,
  CreateApiKeyResponseSuccess,
} from './interfaces/create-api-key-options.interface';
import type {
  ListApiKeysOptions,
  ListApiKeysResponse,
  ListApiKeysResponseSuccess,
} from './interfaces/list-api-keys.interface';
import type {
  RemoveApiKeyResponse,
  RemoveApiKeyResponseSuccess,
} from './interfaces/remove-api-keys.interface';
import type {
  UpdateApiKeyOptions,
  UpdateApiKeyResponse,
  UpdateApiKeyResponseSuccess,
} from './interfaces/update-api-key-options.interface';

export class ApiKeys {
  constructor(private readonly resend: Resend) {}

  async create(
    payload: CreateApiKeyOptions,
    requestOptions: CreateApiKeyRequestOptions = {},
  ): Promise<CreateApiKeyResponse> {
    const data = await this.resend.post<CreateApiKeyResponseSuccess>(
      '/api-keys',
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
  ): Promise<ListApiKeysResponse>;
  async list(
    options?: ListApiKeysOptions,
    requestOptions?: RequestOptions,
  ): Promise<ListApiKeysResponse>;
  async list(
    options: ListApiKeysOptions = {},
    requestOptions: RequestOptions = {},
  ): Promise<ListApiKeysResponse> {
    warnListWithoutLimit('api keys', 'resend.apiKeys.listAll()', options);
    const url = buildPaginationUrl('/api-keys', options);

    const data = await this.resend.get<ListApiKeysResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  listAll(
    options: Omit<ListApiKeysOptions, 'after' | 'before'> = {},
    requestOptions: RequestOptions = {},
  ): AsyncGenerator<
    ListApiKeysResponseSuccess['data'][number],
    void,
    undefined
  > {
    return paginate(
      (page) => this.list({ ...options, ...page }, requestOptions),
      options.limit,
    );
  }

  async update(
    id: string,
    payload: UpdateApiKeyOptions,
    requestOptions: RequestOptions = {},
  ): Promise<UpdateApiKeyResponse> {
    const data = await this.resend.patch<UpdateApiKeyResponseSuccess>(
      `/api-keys/${id}`,
      payload,
      requestOptions,
    );
    return data;
  }

  async remove(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<RemoveApiKeyResponse> {
    const data = await this.resend.delete<RemoveApiKeyResponseSuccess>(
      `/api-keys/${id}`,
      undefined,
      requestOptions,
    );
    return data;
  }
}

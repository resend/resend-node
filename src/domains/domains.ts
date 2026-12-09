import type { RequestOptions } from '../common/interfaces/request-options.interface';
import { buildPaginationUrl } from '../common/utils/build-pagination-query';
import { paginate, warnListWithoutLimit } from '../common/utils/paginate';
import { parseDomainToApiOptions } from '../common/utils/parse-domain-to-api-options';
import type { Resend } from '../resend';
import { DomainClaims } from './claims/domain-claims';
import { Forge } from './forge/forge';
import type {
  CreateDomainOptions,
  CreateDomainRequestOptions,
  CreateDomainResponse,
  CreateDomainResponseSuccess,
} from './interfaces/create-domain-options.interface';
import type {
  GetDomainResponse,
  GetDomainResponseSuccess,
} from './interfaces/get-domain.interface';
import type {
  ListDomainsOptions,
  ListDomainsResponse,
  ListDomainsResponseSuccess,
} from './interfaces/list-domains.interface';
import type {
  RemoveDomainsResponse,
  RemoveDomainsResponseSuccess,
} from './interfaces/remove-domain.interface';
import type {
  UpdateDomainsOptions,
  UpdateDomainsResponse,
  UpdateDomainsResponseSuccess,
} from './interfaces/update-domain.interface';
import type {
  VerifyDomainsOptions,
  VerifyDomainsResponse,
  VerifyDomainsResponseSuccess,
} from './interfaces/verify-domain.interface';

export class Domains {
  readonly claims: DomainClaims;
  readonly forge: Forge;

  constructor(private readonly resend: Resend) {
    this.claims = new DomainClaims(this.resend);
    this.forge = new Forge(this.resend);
  }

  async create(
    payload: CreateDomainOptions,
    requestOptions: CreateDomainRequestOptions = {},
  ): Promise<CreateDomainResponse> {
    const data = await this.resend.post<CreateDomainResponseSuccess>(
      '/domains',
      parseDomainToApiOptions(payload),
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
  ): Promise<ListDomainsResponse>;
  async list(
    options?: ListDomainsOptions,
    requestOptions?: RequestOptions,
  ): Promise<ListDomainsResponse>;
  async list(
    options: ListDomainsOptions = {},
    requestOptions: RequestOptions = {},
  ): Promise<ListDomainsResponse> {
    warnListWithoutLimit('domains', 'resend.domains.listAll()', options);
    const url = buildPaginationUrl('/domains', options);

    const data = await this.resend.get<ListDomainsResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  listAll(
    options: Omit<ListDomainsOptions, 'after' | 'before'> = {},
    requestOptions: RequestOptions = {},
  ): AsyncGenerator<
    ListDomainsResponseSuccess['data'][number],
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
  ): Promise<GetDomainResponse> {
    const data = await this.resend.get<GetDomainResponseSuccess>(
      `/domains/${id}`,
      requestOptions,
    );

    return data;
  }

  async update(
    payload: UpdateDomainsOptions,
    requestOptions: RequestOptions = {},
  ): Promise<UpdateDomainsResponse> {
    const data = await this.resend.patch<UpdateDomainsResponseSuccess>(
      `/domains/${payload.id}`,
      {
        click_tracking: payload.clickTracking,
        open_tracking: payload.openTracking,
        tls: payload.tls,
        capabilities: payload.capabilities,
        tracking_subdomain: payload.trackingSubdomain,
      },
      requestOptions,
    );
    return data;
  }

  async remove(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<RemoveDomainsResponse> {
    const data = await this.resend.delete<RemoveDomainsResponseSuccess>(
      `/domains/${id}`,
      undefined,
      requestOptions,
    );
    return data;
  }

  async verify(
    id: string,
    options: VerifyDomainsOptions = {},
  ): Promise<VerifyDomainsResponse> {
    const { scope, ...requestOptions } = options;
    const data = await this.resend.post<VerifyDomainsResponseSuccess>(
      `/domains/${id}/verify`,
      scope ? { scope } : undefined,
      requestOptions,
    );
    return data;
  }
}

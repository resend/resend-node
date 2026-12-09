import type { RequestOptions } from '../common/interfaces/request-options.interface';
import {
  buildPaginationQuery,
  buildPaginationUrl,
} from '../common/utils/build-pagination-query';
import { paginate, warnListWithoutLimit } from '../common/utils/paginate';
import { render } from '../render';
import type { Resend } from '../resend';
import type {
  CancelBroadcastResponse,
  CancelBroadcastResponseSuccess,
} from './interfaces/cancel-broadcast.interface';
import type {
  CreateBroadcastOptions,
  CreateBroadcastRequestOptions,
} from './interfaces/create-broadcast-options.interface';
import type {
  DuplicateBroadcastResponse,
  DuplicateBroadcastResponseSuccess,
} from './interfaces/duplicate-broadcast.interface';
import type {
  GetBroadcastResponse,
  GetBroadcastResponseSuccess,
} from './interfaces/get-broadcast.interface';
import type {
  ListBroadcastClickedLinksOptions,
  ListBroadcastClickedLinksResponse,
  ListBroadcastClickedLinksResponseSuccess,
} from './interfaces/list-broadcast-clicked-links.interface';
import type {
  BroadcastRecipientEventType,
  ListBroadcastRecipientsOptions,
  ListBroadcastRecipientsResponse,
  ListBroadcastRecipientsResponseSuccess,
} from './interfaces/list-broadcast-recipients.interface';
import type {
  ListBroadcastsOptions,
  ListBroadcastsResponse,
  ListBroadcastsResponseSuccess,
} from './interfaces/list-broadcasts.interface';
import type {
  RemoveBroadcastResponse,
  RemoveBroadcastResponseSuccess,
} from './interfaces/remove-broadcast.interface';
import type {
  SendBroadcastOptions,
  SendBroadcastRequestOptions,
  SendBroadcastResponse,
  SendBroadcastResponseSuccess,
} from './interfaces/send-broadcast-options.interface';
import type {
  UpdateBroadcastOptions,
  UpdateBroadcastResponse,
  UpdateBroadcastResponseSuccess,
} from './interfaces/update-broadcast.interface';

export class Broadcasts {
  constructor(private readonly resend: Resend) {}

  async create(
    payload: CreateBroadcastOptions,
    requestOptions: CreateBroadcastRequestOptions = {},
  ): Promise<SendBroadcastResponse> {
    const html = payload.react ? await render(payload.react) : payload.html;

    const data = await this.resend.post<SendBroadcastResponseSuccess>(
      '/broadcasts',
      {
        name: payload.name,
        segment_id: payload.segmentId,
        audience_id: payload.audienceId,
        preview_text: payload.previewText,
        from: payload.from,
        html,
        reply_to: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
        topic_id: payload.topicId,
        send: payload.send,
        scheduled_at: payload.scheduledAt,
      },
      requestOptions,
    );

    return data;
  }

  async send(
    id: string,
    payload?: SendBroadcastOptions,
    requestOptions: SendBroadcastRequestOptions = {},
  ): Promise<SendBroadcastResponse> {
    const data = await this.resend.post<SendBroadcastResponseSuccess>(
      `/broadcasts/${id}/send`,
      { scheduled_at: payload?.scheduledAt },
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
  ): Promise<ListBroadcastsResponse>;
  async list(
    options?: ListBroadcastsOptions,
    requestOptions?: RequestOptions,
  ): Promise<ListBroadcastsResponse>;
  async list(
    options: ListBroadcastsOptions = {},
    requestOptions: RequestOptions = {},
  ): Promise<ListBroadcastsResponse> {
    warnListWithoutLimit('broadcasts', 'resend.broadcasts.listAll()', options);
    const url = buildPaginationUrl('/broadcasts', options);

    const data = await this.resend.get<ListBroadcastsResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  listAll(
    options: Omit<ListBroadcastsOptions, 'after' | 'before'> = {},
    requestOptions: RequestOptions = {},
  ): AsyncGenerator<
    ListBroadcastsResponseSuccess['data'][number],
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
  ): Promise<GetBroadcastResponse> {
    const data = await this.resend.get<GetBroadcastResponseSuccess>(
      `/broadcasts/${id}`,
      requestOptions,
    );
    return data;
  }

  async recipients<T extends BroadcastRecipientEventType>(
    id: string,
    options: ListBroadcastRecipientsOptions<T>,
    requestOptions: RequestOptions = {},
  ): Promise<ListBroadcastRecipientsResponse<T>> {
    const queryString = buildRecipientsQuery(
      options as ListBroadcastRecipientsOptions,
    );
    const url = `/broadcasts/${id}/recipients?${queryString}`;

    const data = await this.resend.get<
      ListBroadcastRecipientsResponseSuccess<T>
    >(url, requestOptions);
    return data;
  }

  async clickedLinks(
    id: string,
    options: ListBroadcastClickedLinksOptions = {},
    requestOptions: RequestOptions = {},
  ): Promise<ListBroadcastClickedLinksResponse> {
    const url = buildPaginationUrl(`/broadcasts/${id}/clicked-links`, options);

    const data =
      await this.resend.get<ListBroadcastClickedLinksResponseSuccess>(
        url,
        requestOptions,
      );
    return data;
  }

  async remove(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<RemoveBroadcastResponse> {
    const data = await this.resend.delete<RemoveBroadcastResponseSuccess>(
      `/broadcasts/${id}`,
      undefined,
      requestOptions,
    );
    return data;
  }

  async cancel(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<CancelBroadcastResponse> {
    const data = await this.resend.post<CancelBroadcastResponseSuccess>(
      `/broadcasts/${id}/cancel`,
      undefined,
      requestOptions,
    );
    return data;
  }

  async duplicate(
    id: string,
    requestOptions: RequestOptions = {},
  ): Promise<DuplicateBroadcastResponse> {
    const data = await this.resend.post<DuplicateBroadcastResponseSuccess>(
      `/broadcasts/${id}/duplicate`,
      undefined,
      requestOptions,
    );
    return data;
  }

  async update(
    id: string,
    payload: UpdateBroadcastOptions,
    requestOptions: RequestOptions = {},
  ): Promise<UpdateBroadcastResponse> {
    const html = payload.react ? await render(payload.react) : payload.html;

    const data = await this.resend.patch<UpdateBroadcastResponseSuccess>(
      `/broadcasts/${id}`,
      {
        name: payload.name,
        segment_id: payload.segmentId,
        audience_id: payload.audienceId,
        from: payload.from,
        html,
        text: payload.text,
        subject: payload.subject,
        reply_to: payload.replyTo,
        preview_text: payload.previewText,
        topic_id: payload.topicId,
      },
      requestOptions,
    );
    return data;
  }
}

function buildRecipientsQuery(options: ListBroadcastRecipientsOptions) {
  const { type, email, bounceType, ...pagination } = options;
  const searchParams = new URLSearchParams(buildPaginationQuery(pagination));

  searchParams.set('type', type);

  if (email !== undefined) {
    searchParams.set('email', email);
  }

  if (bounceType !== undefined) {
    searchParams.set('bounce_type', bounceType);
  }

  return searchParams.toString();
}

import { buildPaginationUrl } from '../../common/utils/build-pagination-query';
import type { Resend } from '../../resend';
import type {
  ListContactTopicsOptions,
  ListContactTopicsRequestOptions,
  ListContactTopicsResponse,
  ListContactTopicsResponseSuccess,
} from './interfaces/list-contact-topics.interface';
import type {
  UpdateContactTopicsOptions,
  UpdateContactTopicsRequestOptions,
  UpdateContactTopicsResponse,
  UpdateContactTopicsResponseSuccess,
} from './interfaces/update-contact-topics.interface';

export class ContactTopics {
  constructor(private readonly resend: Resend) {}

  async update(
    payload: UpdateContactTopicsOptions,
    requestOptions: UpdateContactTopicsRequestOptions = {},
  ): Promise<UpdateContactTopicsResponse> {
    const identifier = payload.email || payload.id;

    if (!identifier) {
      return {
        data: null,
        headers: null,
        error: {
          message: 'Missing `id` or `email` field.',
          statusCode: null,
          name: 'missing_required_field',
        },
      };
    }

    return this.resend.patch<UpdateContactTopicsResponseSuccess>(
      `/contacts/${encodeURIComponent(identifier)}/topics`,
      payload.topics,
      requestOptions,
    );
  }

  async list(
    options: ListContactTopicsOptions,
    requestOptions: ListContactTopicsRequestOptions = {},
  ): Promise<ListContactTopicsResponse> {
    const identifier = options.email || options.id;

    if (!identifier) {
      return {
        data: null,
        headers: null,
        error: {
          message: 'Missing `id` or `email` field.',
          statusCode: null,
          name: 'missing_required_field',
        },
      };
    }

    const url = buildPaginationUrl(
      `/contacts/${encodeURIComponent(identifier)}/topics`,
      options,
    );

    return this.resend.get<ListContactTopicsResponseSuccess>(
      url,
      requestOptions,
    );
  }
}

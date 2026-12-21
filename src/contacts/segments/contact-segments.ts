import type { RequestOptions } from '../../common/interfaces/request-options.interface';
import { buildPaginationUrl } from '../../common/utils/build-pagination-query';
import type { Resend } from '../../resend';
import type {
  AddContactSegmentOptions,
  AddContactSegmentResponse,
  AddContactSegmentResponseSuccess,
} from './interfaces/add-contact-segment.interface';
import type {
  ListContactSegmentsOptions,
  ListContactSegmentsResponse,
  ListContactSegmentsResponseSuccess,
} from './interfaces/list-contact-segments.interface';
import type {
  RemoveContactSegmentOptions,
  RemoveContactSegmentResponse,
  RemoveContactSegmentResponseSuccess,
} from './interfaces/remove-contact-segment.interface';

export class ContactSegments {
  constructor(private readonly resend: Resend) {}

  async list(
    options: ListContactSegmentsOptions,
    requestOptions: RequestOptions = {},
  ): Promise<ListContactSegmentsResponse> {
    const identifier = options.email || options.contactId;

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
      `/contacts/${encodeURIComponent(identifier)}/segments`,
      options,
    );

    const data = await this.resend.get<ListContactSegmentsResponseSuccess>(
      url,
      requestOptions,
    );
    return data;
  }

  async add(
    options: AddContactSegmentOptions,
    requestOptions: RequestOptions = {},
  ): Promise<AddContactSegmentResponse> {
    const identifier = options.email || options.contactId;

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

    return this.resend.post<AddContactSegmentResponseSuccess>(
      `/contacts/${encodeURIComponent(identifier)}/segments/${options.segmentId}`,
      undefined,
      requestOptions,
    );
  }

  async remove(
    options: RemoveContactSegmentOptions,
    requestOptions: RequestOptions = {},
  ): Promise<RemoveContactSegmentResponse> {
    const identifier = options.email || options.contactId;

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

    return this.resend.delete<RemoveContactSegmentResponseSuccess>(
      `/contacts/${encodeURIComponent(identifier)}/segments/${options.segmentId}`,
      undefined,
      requestOptions,
    );
  }
}

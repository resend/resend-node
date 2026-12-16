import type { PaginatedData, PaginationOptions } from '../../common/interfaces';
import type { Response } from '../../interfaces';
import type { Topic } from './topic';

export type ListTopicsOptions = PaginationOptions & {
  /**
   * @deprecated Pass `headers` in the second argument: `topics.list({}, { headers })`.
   */
  headers?: HeadersInit;
  /**
   * @deprecated Pass `signal` in the second argument: `topics.list({}, { signal })`.
   */
  signal?: AbortSignal;
};

export type ListTopicsResponseSuccess = PaginatedData<Topic[]>;

export type ListTopicsResponse = Response<ListTopicsResponseSuccess>;

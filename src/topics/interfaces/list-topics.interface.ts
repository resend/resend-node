import type { PaginatedData, PaginationOptions } from '../../common/interfaces';
import type { Response } from '../../interfaces';
import type { Topic } from './topic';

export type ListTopicsOptions = PaginationOptions;

export type ListTopicsResponseSuccess = PaginatedData<Topic[]>;

export type ListTopicsResponse = Response<ListTopicsResponseSuccess>;

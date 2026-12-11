import type { Response } from '../../interfaces';
import type { SecurityCheck } from './security-check';

export type ListSecurityChecksResponseSuccess = {
  object: 'list';
  has_more: false;
  data: SecurityCheck[];
};

export type ListSecurityChecksResponse =
  Response<ListSecurityChecksResponseSuccess>;

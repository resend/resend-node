import type { Response } from '../../interfaces';
import type { SecurityCheckFinding, SecurityCheckId } from './security-check';

export type ListSecurityCheckFindingsOptions = {
  securityCheckId: SecurityCheckId;
};

export type ListSecurityCheckFindingsResponseSuccess = {
  object: 'list';
  has_more: false;
  /** Up to 250 findings. `finding_count` on the check is the full number. */
  data: SecurityCheckFinding[];
};

export type ListSecurityCheckFindingsResponse =
  Response<ListSecurityCheckFindingsResponseSuccess>;

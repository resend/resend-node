import type { Response } from '../../interfaces';

export type RecheckSecurityChecksResponseSuccess = {
  object: 'security_check_recheck';
};

export type RecheckSecurityChecksResponse =
  Response<RecheckSecurityChecksResponseSuccess>;

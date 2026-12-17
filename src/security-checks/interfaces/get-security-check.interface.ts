import type { Response } from '../../interfaces';
import type { SecurityCheck } from './security-check';

export type GetSecurityCheckResponseSuccess = SecurityCheck;

export type GetSecurityCheckResponse =
  Response<GetSecurityCheckResponseSuccess>;

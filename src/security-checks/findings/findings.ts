import type { RequestOptions } from '../../common/interfaces/request-options.interface';
import type { Resend } from '../../resend';
import type {
  ListSecurityCheckFindingsOptions,
  ListSecurityCheckFindingsResponse,
  ListSecurityCheckFindingsResponseSuccess,
} from '../interfaces/list-security-check-findings.interface';

export class Findings {
  constructor(private readonly resend: Resend) {}

  async list(
    options: ListSecurityCheckFindingsOptions,
    requestOptions: RequestOptions = {},
  ): Promise<ListSecurityCheckFindingsResponse> {
    const { securityCheckId } = options;

    const data =
      await this.resend.get<ListSecurityCheckFindingsResponseSuccess>(
        `/security-checks/${encodeURIComponent(securityCheckId)}/findings`,
        requestOptions,
      );
    return data;
  }
}

import type { RequestOptions } from '../common/interfaces/request-options.interface';
import type { Resend } from '../resend';
import { Findings } from './findings/findings';
import type {
  GetSecurityCheckResponse,
  GetSecurityCheckResponseSuccess,
  ListSecurityChecksResponse,
  ListSecurityChecksResponseSuccess,
  RecheckSecurityChecksResponse,
  RecheckSecurityChecksResponseSuccess,
  SecurityCheckId,
} from './interfaces';

export class SecurityChecks {
  readonly findings: Findings;

  constructor(private readonly resend: Resend) {
    this.findings = new Findings(resend);
  }

  async list(
    requestOptions: RequestOptions = {},
  ): Promise<ListSecurityChecksResponse> {
    const data = await this.resend.get<ListSecurityChecksResponseSuccess>(
      '/security-checks',
      requestOptions,
    );
    return data;
  }

  async get(
    id: SecurityCheckId,
    requestOptions: RequestOptions = {},
  ): Promise<GetSecurityCheckResponse> {
    const data = await this.resend.get<GetSecurityCheckResponseSuccess>(
      `/security-checks/${encodeURIComponent(id)}`,
      requestOptions,
    );
    return data;
  }

  async recheck(
    requestOptions: RequestOptions = {},
  ): Promise<RecheckSecurityChecksResponse> {
    const data = await this.resend.post<RecheckSecurityChecksResponseSuccess>(
      '/security-checks/recheck',
      undefined,
      requestOptions,
    );
    return data;
  }
}

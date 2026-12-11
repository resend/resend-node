export type SecurityCheckFinding =
  | {
      object: 'api_key';
      id: string;
      name: string;
    }
  | {
      object: 'oauth_grant';
      id: string;
      name: string;
    }
  | {
      object: 'sdk_version';
      id: string;
      name: string;
      latest_version: string | null;
      api_key_names: string[] | null;
      caller_count: number | null;
    };

export interface SecurityCheck {
  object: 'security_check';
  id: string;
  severity: 'high' | 'medium' | 'low';
  status: 'passed' | 'failed' | 'unknown';
  title: string;
  description: string;
  criteria: string;
  dashboard_url: string | null;
  evaluated_at: string | null;
  status_changed_at: string | null;
  finding_count: number;
  findings: SecurityCheckFinding[];
}

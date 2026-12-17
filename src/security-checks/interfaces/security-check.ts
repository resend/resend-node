export type SecurityCheckId =
  | 'team.mfa_required'
  | 'team.owner_ratio'
  | 'members.mfa_enabled'
  | 'members.recently_signed_in'
  | 'api_keys.recently_used'
  | 'api_keys.least_privilege'
  | 'oauth_grants.recently_used'
  | 'sdks.up_to_date'
  | (string & {});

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
  id: SecurityCheckId;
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

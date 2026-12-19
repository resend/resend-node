export type RESEND_ERROR_CODE_KEY =
  | 'invalid_idempotency_key'
  | 'validation_error'
  | 'missing_api_key'
  | 'restricted_api_key'
  | 'invalid_api_key'
  | 'suspended_api_key'
  | 'email_above_quota'
  | 'invalid_permission'
  | 'not_found'
  | 'method_not_allowed'
  | 'invalid_idempotent_request'
  | 'concurrent_idempotent_requests'
  | 'forge_not_enabled'
  | 'invalid_attachment'
  | 'invalid_from_address'
  | 'invalid_access'
  | 'invalid_parameter'
  | 'invalid_region'
  | 'missing_required_field'
  | 'missing_required_parameter'
  | 'forge_unavailable'
  | 'return_path_unavailable'
  | 'monthly_quota_exceeded'
  | 'daily_quota_exceeded'
  | 'daily_search_quota_exceeded'
  | 'rate_limit_exceeded'
  | 'run_quota_exceeded'
  | 'resource_in_use'
  | 'resource_locked'
  | 'security_error'
  | 'application_error'
  | 'dns_lookup_failed'
  | 'service_unavailable'
  | 'internal_server_error';

export type Response<T> = (
  | {
      data: T;
      error: null;
    }
  | { error: ErrorResponse; data: null }
) & {
  headers: Record<string, string> | null;
};

export type ErrorResponseUsedBy = {
  object: 'automation';
  id: string;
  name: string;
  status: 'enabled' | 'draining';
};

export type ErrorResponse = {
  message: string;
  statusCode: number | null;
} & (
  | { name: Exclude<RESEND_ERROR_CODE_KEY, 'resource_in_use'> }
  | { name: 'resource_in_use'; used_by: ErrorResponseUsedBy[] }
);

export type Tag = { name: string; value: string };

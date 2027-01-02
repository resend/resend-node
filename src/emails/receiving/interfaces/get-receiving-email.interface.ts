import type { Response } from '../../../interfaces';

/**
 * Attachment metadata embedded in the GET /inbounds/{id} response.
 * These are raw DB values — fields are nullable and content_disposition is
 * not normalized to a literal union.
 *
 * Not to be confused with AttachmentData, which is the shape returned by the
 * dedicated attachment endpoints (includes download_url and expires_at).
 */
export interface InboundAttachment {
  id: string;
  filename: string | null;
  size: number;
  content_type: string;
  content_id: string | null;
  content_disposition: string | null;
}

export type ReceivingEmailAuthenticationStatus =
  | 'pass'
  | 'fail'
  | 'gray'
  | 'processing_failed'
  | 'disabled'
  | 'unknown';

export interface ReceivingEmailAuthentication {
  spf?: ReceivingEmailAuthenticationStatus;
  dkim?: ReceivingEmailAuthenticationStatus;
  dmarc?: ReceivingEmailAuthenticationStatus;
}

export interface GetReceivingEmailResponseSuccess {
  object: 'email';
  id: string;
  to: string[];
  from: string;
  created_at: string;
  subject: string;
  bcc: string[] | null;
  cc: string[] | null;
  reply_to: string[] | null;
  received_for: string[];
  authentication?: ReceivingEmailAuthentication | null;
  html: string | null;
  html_format?: 'data_uri' | 'cid';
  text: string | null;
  headers: Record<string, string> | null;
  message_id: string;
  raw?: {
    download_url: string;
    expires_at: string;
  } | null;
  attachments: InboundAttachment[];
}

export type GetReceivingEmailResponse =
  Response<GetReceivingEmailResponseSuccess>;

export interface GetReceivingEmailOptions {
  /**
   * Controls how inline images are returned inside `html`. By default (or when
   * set to `'data_uri'`), inline images appear in `html` as base64 `data:` URIs.
   * Set to `'cid'` to keep the original `<img src="cid:..." />` references
   * instead, each of which matches the `content_id` of an attachment.
   */
  html_format?: 'data_uri' | 'cid';
}

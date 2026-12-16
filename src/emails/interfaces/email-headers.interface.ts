/**
 * Custom headers to add to the email.
 *
 * @example
 * ```ts
 * await resend.emails.send({
 *   from: 'Acme <onboarding@resend.dev>',
 *   to: ['delivered@resend.dev'],
 *   subject: 'Your verification code',
 *   html: '<p>Your code is 123456</p>',
 *   headers: {
 *     'X-Entity-Ref-ID': 'xxx_xxxx',
 *     'OTP-Token': '"123456"; origin="https://example.com"',
 *   },
 * });
 * ```
 *
 * @link https://resend.com/docs/dashboard/emails/custom-headers
 * @link https://resend.com/docs/api-reference/emails/send-email#body-parameters
 */
export interface EmailHeaders {
  /**
   * The one-time code in the email and the origin where the code is valid.
   * Email clients and browsers can read it to offer the code to the user
   * without them opening the email. The origin protects against phishing.
   *
   * This is an early IETF draft, and no email client reads it yet.
   *
   * @example '"123456"; origin="https://example.com"'
   *
   * @link https://resend.com/blog/the-future-of-email-verification
   * @link https://www.ietf.org/archive/id/draft-goto-otp-token-01.html
   */
  'OTP-Token'?: string;
  /**
   * A unique value per email that stops Gmail from grouping emails with the
   * same subject into one thread.
   *
   * @example 'xxx_xxxx'
   *
   * @link https://resend.com/docs/dashboard/emails/custom-headers
   */
  'X-Entity-Ref-ID'?: string;
  /**
   * The Message-ID of the email this one replies to. Email clients use it to
   * show the reply in the same thread. Start the subject with `Re:` as well.
   *
   * @example '<111e8400-e29b-41d4-a716-446655440000@example.com>'
   *
   * @link https://resend.com/docs/dashboard/receiving/reply-to-emails
   * @link https://datatracker.ietf.org/doc/html/rfc5322#section-3.6.4
   */
  'In-Reply-To'?: string;
  /**
   * The Message-IDs of every earlier email in the thread, oldest first and
   * separated by spaces. Use it with `In-Reply-To` for long threads.
   *
   * @example '<first@example.com> <second@example.com>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc5322#section-3.6.4
   */
  References?: string;
  /**
   * Where the recipient can unsubscribe, as a `mailto:` or `https:` URI in
   * angle brackets. Email clients show an unsubscribe button next to the
   * sender. Gmail and Yahoo require it for bulk senders.
   *
   * @example '<https://example.com/unsubscribe?id=123>'
   *
   * @link https://resend.com/docs/dashboard/emails/add-unsubscribe-to-transactional-emails
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.2
   */
  'List-Unsubscribe'?: string;
  /**
   * Turns on one-click unsubscribe. The email client sends a POST request to
   * the `https:` URI in `List-Unsubscribe` with this value as the body.
   *
   * @example 'List-Unsubscribe=One-Click'
   *
   * @link https://resend.com/docs/dashboard/emails/add-unsubscribe-to-transactional-emails
   * @link https://datatracker.ietf.org/doc/html/rfc8058
   */
  'List-Unsubscribe-Post'?: 'List-Unsubscribe=One-Click' | (string & {});
  /**
   * A stable identifier for the mailing list. Email clients use it to filter
   * and group emails from the same list.
   *
   * @example 'Acme Newsletter <newsletter.example.com>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2919
   */
  'List-Id'?: string;
  /**
   * Where the recipient can get help with the mailing list.
   *
   * @example '<mailto:help@example.com>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.1
   */
  'List-Help'?: string;
  /**
   * Where a person can subscribe to the mailing list.
   *
   * @example '<https://example.com/subscribe>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.3
   */
  'List-Subscribe'?: string;
  /**
   * Where to post to the mailing list, or `NO` when posting is not allowed.
   *
   * @example '<mailto:list@example.com>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.4
   */
  'List-Post'?: string;
  /**
   * How to reach the person who runs the mailing list.
   *
   * @example '<mailto:owner@example.com>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.5
   */
  'List-Owner'?: string;
  /**
   * Where the archive of the mailing list is.
   *
   * @example '<https://example.com/archive>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2369#section-3.6
   */
  'List-Archive'?: string;
  /**
   * A permanent link to the archived copy of this email.
   *
   * @example '<https://example.com/archive/123>'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc5064
   */
  'Archived-At'?: string;
  /**
   * Marks the email as sent by a program and not by a person. Mail servers
   * use it to avoid answering with an auto-reply, which prevents mail loops.
   *
   * @example 'auto-generated'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc3834#section-5
   */
  'Auto-Submitted'?:
    | 'auto-generated'
    | 'auto-replied'
    | 'auto-notified'
    | 'no'
    | (string & {});
  /**
   * Tells Microsoft Exchange and Outlook which automatic replies not to send,
   * such as out-of-office replies. Separate several values with commas.
   *
   * @example 'OOF, AutoReply'
   *
   * @link https://learn.microsoft.com/en-us/openspecs/exchange_server_protocols/ms-oxcmail/ced68690-498a-4567-9d14-5c01f974d8b1
   */
  'X-Auto-Response-Suppress'?:
    | 'All'
    | 'OOF'
    | 'AutoReply'
    | 'DR'
    | 'NDR'
    | 'RN'
    | 'NRN'
    | 'None'
    | (string & {});
  /**
   * A non-standard header that marks bulk or automated email. Many mail
   * servers skip auto-replies when they see it. Prefer `Auto-Submitted`.
   *
   * @example 'bulk'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc3834#section-3.1.8
   */
  Precedence?: 'bulk' | 'list' | 'junk' | (string & {});
  /**
   * Up to four identifiers separated by colons, the last one being your
   * sender ID. Gmail uses them to break down spam complaints by campaign in
   * Postmaster Tools.
   *
   * @example 'campaign123:customer456:newsletter:acme'
   *
   * @link https://support.google.com/a/answer/6254652
   */
  'Feedback-ID'?: string;
  /**
   * The selector of the BIMI record to use for this email, when your domain
   * publishes more than one logo.
   *
   * @example 'v=BIMI1; s=selector'
   *
   * @link https://resend.com/docs/dashboard/domains/bimi
   * @link https://datatracker.ietf.org/doc/draft-brand-indicators-for-message-identification/
   */
  'BIMI-Selector'?: string;
  /**
   * How important the email is. Outlook and some other clients show a marker
   * for `high` and `low`.
   *
   * @example 'high'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2156
   */
  Importance?: 'high' | 'normal' | 'low' | (string & {});
  /**
   * How fast the email should be delivered.
   *
   * @example 'urgent'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc2156
   */
  Priority?: 'urgent' | 'normal' | 'non-urgent' | (string & {});
  /**
   * A non-standard priority from `1` (highest) to `5` (lowest) that Outlook,
   * Apple Mail and Thunderbird read. Prefer `Importance`.
   *
   * @example '1'
   */
  'X-Priority'?: '1' | '2' | '3' | '4' | '5' | (string & {});
  /**
   * The languages the email is written in, as language tags separated by
   * commas.
   *
   * @example 'en, pt-BR'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc3282
   */
  'Content-Language'?: string;
  /**
   * The address that should get a read receipt when the recipient opens the
   * email. Email clients ask the recipient first, and many ignore it.
   *
   * @example 'receipts@example.com'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc8098#section-2.1
   */
  'Disposition-Notification-To'?: string;
  /**
   * The recipient address and the date since which you know who owns it. The
   * receiving server rejects the email if the address changed owner after
   * that date. This protects password resets sent to a recycled address.
   *
   * @example 'user@example.com; Mon, 1 Jun 2026 09:23:01 -0700'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc7293
   */
  'Require-Recipient-Valid-Since'?: string;
  /**
   * Words or phrases that describe the email, separated by commas.
   *
   * @example 'invoice, billing'
   *
   * @link https://datatracker.ietf.org/doc/html/rfc5322#section-3.6.5
   */
  Keywords?: string;
  /**
   * Free text about the email that is not part of the body.
   *
   * @link https://datatracker.ietf.org/doc/html/rfc5322#section-3.6.5
   */
  Comments?: string;
  [header: string]: string | undefined;
}

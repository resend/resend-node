
![nodejs-og](https://github.com/user-attachments/assets/7bc8f7c1-1877-4ddd-89f9-4f8d9bc32ed5)

<p align="center">
  <a href="https://resend.com/docs/send-with-nodejs">Quickstart Docs</a>
</p>

<p align="center">
  Framework guides
</p>
<p align="center">
  <a href="https://resend.com/docs/send-with-nextjs">Next.js</a> ·
  <a href="https://resend.com/docs/send-with-remix">Remix</a> ·
  <a href="https://resend.com/docs/send-with-nuxt">Nuxt</a> ·
  <a href="https://resend.com/docs/send-with-express">Express</a> ·
  <a href="https://resend.com/docs/send-with-redwoodjs">RedwoodJS</a> ·
  <a href="https://resend.com/docs/send-with-hono">Hono</a> ·
  <a href="https://resend.com/docs/send-with-bun">Bun</a> ·
  <a href="https://resend.com/docs/send-with-astro">Astro</a>
</p>

# Resend Node.js SDK

Node.js library for the Resend API.

## Install

```bash
npm install resend
# or
yarn add resend
```

## Examples

Send email with:

- [Node.js](https://github.com/resend/resend-node-example)
- [Next.js (App Router)](https://github.com/resend/resend-nextjs-app-router-example)
- [Next.js (Pages Router)](https://github.com/resend/resend-nextjs-pages-router-example)
- [Express](https://github.com/resend/resend-express-example)

## Setup

[Create an API key](https://resend.com/api-keys) and set `RESEND_API_KEY` in your server's environment before starting your app. Keep the key out of source code.

```js
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
```

## Usage

Send your first email:

```js
const { data } = await resend.emails.send({
  from: 'you@example.com',
  to: 'user@gmail.com',
  replyTo: 'you@example.com',
  subject: 'hello world',
  text: 'it works!',
});

console.log(`Email ${data.id} has been sent`);
```

> [!NOTE]  
> In order to send from your own domain, you will first need to verify your domain in the [Resend Dashboard](https://resend.com/domains). 

## Send email using HTML

Send an email custom HTML content:

```js
const { data } = await resend.emails.send({
  from: 'you@example.com',
  to: 'user@gmail.com',
  replyTo: 'you@example.com',
  subject: 'hello world',
  html: '<strong>it works!</strong>',
});

console.log(`Email ${data.id} with custom HTML content has been sent.`);
```

## Send email using React

Start by creating your email template as a React component.

```jsx
import React from 'react';

export default function EmailTemplate({ firstName, product }) {
  return (
    <div>
      <h1>Welcome, {firstName}!</h1>
      <p>Thanks for trying {product}. We’re thrilled to have you on board.</p>
    </div>
  );
}
```

Then import the template component and pass it to the `react` property.

```jsx
import EmailTemplate from '../components/EmailTemplate';

const { data } = await resend.emails.send({
  from: 'you@example.com',
  to: 'user@gmail.com',
  replyTo: 'you@example.com',
  subject: 'hello world',
  react: <EmailTemplate firstName="John" product="MyApp" />,
});

console.log(`Email ${data.id} with a React template has been sent`);
```

> [!NOTE]
> If you're sending emails from a file that doesn't have JSX transpilation set up (e.g., in a `.js`/`.ts` file instead of JSX/TSX), use React's `jsx` runtime function instead of passing the component as JSX:
>
>```js
>import { jsx } from 'react/jsx-runtime'
>import EmailTemplate from '../components/EmailTemplate';
>
>await resend.emails.send({
>  from: 'you@example.com',
>  to: 'user@gmail.com',
>  replyTo: 'you@example.com',
>  subject: 'hello world',
>  react: jsx(EmailTemplate, { firstName:"John", product:"MyApp" }),
>});
>```

## Request options

Every method takes request options as its last argument. Use `signal` to cancel a request or set a timeout, and `headers` to add request headers:

```ts
const controller = new AbortController();
await resend.emails.send({ ... }, { signal: controller.signal });

// With a timeout (Node.js 18+) and a custom header
await resend.emails.list(
  { limit: 50 },
  { signal: AbortSignal.timeout(5000), headers: { 'X-Trace-Id': traceId } },
);
```

An aborted request returns a network-failure error with a `null` status code. To tell a cancel apart from a real failure, check the status code and `signal.aborted`, and do not match on the error message:

```ts
const signal = AbortSignal.timeout(5000);
const { error } = await resend.emails.list({}, { signal });

if (error?.statusCode === null && signal.aborted) {
  // The request was cancelled or timed out.
}
```

When a method has an optional argument before the request options, pass `undefined` in its place:

```ts
await resend.broadcasts.send(broadcastId, undefined, { signal });
```

A chained `publish()` sends a separate request, so it takes its own options:

```ts
await resend.templates
  .create({ name: 'welcome', html: '<p>Hi</p>' }, { signal })
  .publish({ signal });
```

## Pagination

Paginated list methods return one page at a time. Pass `limit` (1-100) and an `after` or `before` cursor:

```ts
const { data } = await resend.domains.list({ limit: 50 });
```

From March 9, 2027, listing API keys, broadcasts, domains, segments (audiences), or the contacts of a segment without `limit` returns only the first 20 items, with `has_more` set if there are more. Today these calls return every item, and the SDK prints a one-time `ResendWarning` when they're made without `limit`. To get every item, page with `after`:

```ts
const domains = [];
let after: string | undefined;

while (true) {
  const { data, error } = await resend.domains.list({ limit: 100, after });
  if (error) throw error;

  domains.push(...data.data);
  if (!data.has_more) break;
  after = data.data[data.data.length - 1].id;
}
```

## Inboxes

Create an inbox and list its threads:

```js
const { data: inbox } = await resend.inboxes.create({
  emailAddress: 'support@example.com',
  name: 'support',
});

const { data: threads } = await resend.inboxes.threads.list({
  inboxId: inbox.id,
  folders: ['inbox'],
});
```

Every inbox method also accepts the inbox email address instead of its ID:

```js
const { data: threads } = await resend.inboxes.threads.list({
  emailAddress: 'support@example.com',
  folders: ['inbox'],
});

await resend.inboxes.update('support@example.com', { fromName: 'Support' });
```

## License

MIT License


import type { ErrorResponse, Response } from '../../interfaces';

const warnedResources = new Set<string>();

export function warnListWithoutLimit(
  resource: string,
  autoPager: string,
  options?: { limit?: number },
): void {
  if (options?.limit !== undefined || warnedResources.has(resource)) {
    return;
  }
  warnedResources.add(resource);

  const message = `From March 9, 2027, calling ${resource} list without \`limit\` returns only the first 100 items (check \`has_more\`) instead of every item. Pass \`limit\` and page with \`after\`, or use ${autoPager} to fetch every item. See https://resend.com/docs/api-reference/pagination`;

  if (
    typeof process !== 'undefined' &&
    typeof process.emitWarning === 'function'
  ) {
    process.emitWarning(message, 'ResendWarning');
  } else {
    console.warn(message);
  }
}

export type ListAllError = Error & ErrorResponse;

export async function* paginate<Item extends { id: string }>(
  fetchPage: (page: {
    limit: number;
    after?: string;
  }) => Promise<Response<{ data: Item[]; has_more: boolean }>>,
  limit = 100,
): AsyncGenerator<Item, void, undefined> {
  let after: string | undefined;

  while (true) {
    const { data, error } = await fetchPage({ limit, after });

    if (error) {
      throw Object.assign(new Error(error.message), error) as ListAllError;
    }

    yield* data.data;

    const last = data.data[data.data.length - 1];
    if (!data.has_more || !last) {
      return;
    }
    after = last.id;
  }
}

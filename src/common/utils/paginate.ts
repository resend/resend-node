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

  const message = `Calling ${resource} list without \`limit\` is deprecated. From March 9, 2027 the API requires \`limit\` and returns an error without it. Pass \`limit\` (1-100), or use ${autoPager} to fetch every item. See https://resend.com/docs/api-reference/pagination`;

  if (
    typeof process !== 'undefined' &&
    typeof process.emitWarning === 'function'
  ) {
    process.emitWarning(message, 'DeprecationWarning');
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

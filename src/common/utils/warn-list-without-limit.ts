const warnedResources = new Set<string>();

export function warnListWithoutLimit(
  resource: string,
  options?: { limit?: number },
): void {
  if (options?.limit !== undefined || warnedResources.has(resource)) {
    return;
  }
  warnedResources.add(resource);

  const message = `From March 9, 2027, calling ${resource} list without \`limit\` returns only the first 100 items (check \`has_more\`) instead of every item. Pass \`limit\` and page with \`after\`. See https://resend.com/docs/api-reference/pagination`;

  if (
    typeof process !== 'undefined' &&
    typeof process.emitWarning === 'function'
  ) {
    process.emitWarning(message, 'ResendWarning');
  } else {
    console.warn(message);
  }
}

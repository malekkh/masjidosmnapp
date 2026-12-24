const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres throws on malformed uuid input; check first so bad URLs give a 404, not a 500. */
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

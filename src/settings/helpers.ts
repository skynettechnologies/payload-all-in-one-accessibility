/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility - view helpers
 * ---------------------------------------------------------------------------
 * Small functions used by the endpoints (src/settings/endpoints.ts) and the
 * templates in views/ (rendered by scripts/build-settings-page.ts).
 *
 * This file has no imports, so the build script can load it directly.
 */

/** Last value of a query / form field ("a=1&a=2" gives "2"), '' when missing or not text */
export function lastValue(value: unknown): string {
  if (Array.isArray(value)) {
    value = value[value.length - 1];
  }
  return typeof value === 'string' ? value : '';
}

/**
 * Clean the query string sent by the platform.
 *
 * Platforms that cannot provide the admin details (for example headless
 * setups) may send raw placeholders such as "{email}". Those are treated as
 * missing values, so the website is registered with no-reply@<website>.
 */
export function aioaRequest(query: Record<string, unknown>): Record<string, string> {
  const cleaned: Record<string, string> = {};
  for (const [key, raw] of Object.entries(query || {})) {
    const value = lastValue(raw);
    cleaned[key] = /^\{.*\}$/.test(value.trim()) ? '' : value.replace(/[{}]/g, '').trim();
  }
  return cleaned;
}

/** Element id slug: "top_left" => "top-left", "aioa-extra-small-icon" => "extra-small". */
export function aioaSlug(value: string): string {
  return value.replaceAll('aioa-', '').replaceAll('-icon', '').replaceAll('_', '-');
}

/** JSON for a <script type="application/json"> block: <, >, & and ' are escaped */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/&/g, '\\u0026')
    .replace(/'/g, '\\u0027');
}

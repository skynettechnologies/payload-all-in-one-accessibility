/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility - widget script for the website
 * ---------------------------------------------------------------------------
 * URL of the widget <script> every page of the website loads. The widget loads
 * the settings saved for the website by itself. When the website was registered
 * by an admin in the EU, the EU widget script is used.
 */

import * as config from './config.js'
import { getWidgetRegion, isValidDomain, normalizeDomain } from './skynet-widget.js'

/** 'auto': the EU script when the website was registered from the EU, otherwise the global one */
export type WidgetRegion = 'auto' | 'eu' | 'global'

// How long a widget region is remembered: a known region for 6 hours, an unknown one
// (website not registered yet, API not reachable) for 1 minute
const REGION_TTL = 6 * 60 * 60 * 1000
const REGION_RETRY_TTL = 60 * 1000

// Widget script (without the query string) by domain, or the lookup in progress
const regionCache = new Map<string, { base: string; expires: number } | { pending: Promise<string> }>()

/**
 * Widget script URL for a website.
 *
 * @param domain  Website domain, any format ("https://www.example.com/" works).
 *                Without a valid domain the global script is used.
 * @param region  'auto' (default) | 'eu' | 'global'
 */
export async function getWidgetScriptUrl({
  domain = '',
  region = 'auto',
}: {
  domain?: string
  region?: WidgetRegion
} = {}): Promise<string> {
  return (await widgetScriptBase(normalizeDomain(domain), region)) + config.AIOA_WIDGET_QUERY
}

/** Look the region of a website up again on the next page render (after a new registration) */
export function forgetWidgetRegion(domain: string): void {
  regionCache.delete(normalizeDomain(domain))
}

async function widgetScriptBase(domain: string, region: WidgetRegion): Promise<string> {
  if (region === 'eu') {
    return config.AIOA_WIDGET_SCRIPT_EU
  }
  if (region === 'global' || !isValidDomain(domain)) {
    return config.AIOA_WIDGET_SCRIPT
  }

  const cached = regionCache.get(domain)
  if (cached && 'pending' in cached) {
    return cached.pending
  }
  if (cached && cached.expires > Date.now()) {
    return cached.base
  }

  // One lookup at a time per domain: other renders wait for the same answer
  const pending = getWidgetRegion(domain, config.AIOA_WIDGET_REGION_TIMEOUT)
    .catch(() => null)
    .then((found) => {
      const base = found === 'eu' ? config.AIOA_WIDGET_SCRIPT_EU : config.AIOA_WIDGET_SCRIPT
      regionCache.set(domain, {
        base,
        expires: Date.now() + (found ? REGION_TTL : REGION_RETRY_TTL),
      })
      return base
    })
  regionCache.set(domain, { pending })
  return pending
}

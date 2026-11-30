/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility - Payload endpoints (the settings page server)
 * ---------------------------------------------------------------------------
 * The Payload version of the Express app (server.ts) of the other language
 * versions, mounted under the Payload API route (default /api):
 *
 *   GET  <api>/aioa/settings                 The settings page. Reads ?url=, ?username=, ?email=, ?theme=
 *   POST <api>/aioa/route?action=<name>      AJAX router used by the page. Every response is JSON.
 *   GET  <api>/aioa/assets/...               CSS, JavaScript and icons
 *
 * The page and the route answer signed-in admins only (see `access` in src/index.ts).
 * Without ?url= the website is the plugin option `domain`, otherwise the host of the
 * Payload serverURL, otherwise the host the admin panel was opened on. Without
 * ?username= / ?email= the signed-in user's name and email are used.
 *
 * A website that is not registered yet is registered for the free widget (once)
 * as soon as the page opens, with no_required_eu from ipapi.co (EU or not).
 *
 * Route actions (src/settings/skynet-widget.ts):
 *   fetchWidgetSettings  Load settings ({"not_registered": true} for a new website; never registers)
 *   registerDomain       Register the free widget for a new website (once), with no_required_eu
 *   getDashboardLink     Dashboard sign-in link, manage_domain from check-website (paid plans)
 *   fetchScanDetails     Accessibility Score tab: scan results of a domain (paid plans)
 */

import type { Endpoint, PayloadHandler, PayloadRequest } from 'payload'

import * as config from './config.js'
import { aioaRequest, lastValue } from './helpers.js'
import { getSettingsAsset, renderSettingsPage } from './page.js'
import * as SkynetWidget from './skynet-widget.js'
import type { Fields, Page } from './types.js'
import { forgetWidgetRegion } from './widget-script.js'

/** Who may open the settings page and call its route */
export type AccessibilityAccess = (args: { req: PayloadRequest }) => boolean | Promise<boolean>

export type SettingsEndpointOptions = {
  access: AccessibilityAccess
  domain?: string
}

const ACTIONS: Record<string, (req: Fields) => Promise<object>> = {
  fetchWidgetSettings: SkynetWidget.fetchWidgetSettings,
  registerDomain: SkynetWidget.registerDomain,
  getDashboardLink: SkynetWidget.getDashboardLink,
  fetchScanDetails: SkynetWidget.getScanDetails,
}

const LOG_PREFIX = 'All in One Accessibility:'

/**
 * Website domain: the plugin option `domain`, otherwise the host of the Payload
 * serverURL, otherwise the host of the request ('' when none is a valid domain).
 */
export function websiteDomain(req: PayloadRequest, domainOption?: string): string {
  const candidates = [
    domainOption,
    req.payload.config.serverURL,
    req.headers.get('x-forwarded-host')?.split(',')[0],
    req.headers.get('host'),
  ]
  for (const value of candidates) {
    const domain = SkynetWidget.normalizeDomain(value)
    if (SkynetWidget.isValidDomain(domain)) {
      return domain
    }
  }
  return ''
}

export function settingsEndpoints(options: SettingsEndpointOptions): Endpoint[] {
  const base = config.AIOA_ENDPOINT_BASE

  const allowed = async (req: PayloadRequest): Promise<boolean> => {
    try {
      return Boolean(await options.access({ req }))
    } catch (err) {
      req.payload.logger.error({ err, msg: `${LOG_PREFIX} access check failed` })
      return false
    }
  }

  // The settings page (views/layout.ejs)
  const settingsPage: PayloadHandler = async (req) => {
    if (!(await allowed(req))) {
      return textResponse('Only signed-in admins can open the All in One Accessibility settings.', 403)
    }

    const query = aioaRequest(searchParamsObject(req))
    const user = (req.user ?? {}) as Record<string, unknown>

    // Everything the page needs (views/layout.ejs)
    const page: Page = {
      domain: query.url || websiteDomain(req, options.domain),
      name: query.username || text(user.name) || text(user.username),
      email: query.email || text(user.email),
      theme: query.theme === 'light' || query.theme === 'dark' ? query.theme : '',
    }

    return new Response(renderSettingsPage(page), {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    })
  }

  // AJAX router used by the page
  const route: PayloadHandler = async (req) => {
    if (!(await allowed(req))) {
      return jsonResponse({ error: 'Only signed-in admins can change the All in One Accessibility settings.' }, 403)
    }

    const action = lastValue(req.searchParams?.getAll('action'))
    if (!Object.hasOwn(ACTIONS, action)) {
      return jsonResponse({ error: 'Unknown action.' })
    }

    // The page posts application/x-www-form-urlencoded fields; the last value of a name wins
    const fields: Fields = {}
    new URLSearchParams(req.text ? await req.text() : '').forEach((value, key) => {
      fields[key] = value
    })

    try {
      const result = await ACTIONS[action](fields)
      // A new registration can change the widget region: look it up again on the next page render
      if (action === 'registerDomain') {
        forgetWidgetRegion(fields.url ?? '')
      }
      return jsonResponse(result)
    } catch (err) {
      req.payload.logger.error({ err, msg: `${LOG_PREFIX} ${action} failed` })
      return jsonResponse({ error: 'Unable to process the request. Please try again.' }, 500)
    }
  }

  // CSS, JavaScript and icons of the page. Only files of assets/ are served.
  const assetFile =
    (folder: string): PayloadHandler =>
    (req) => {
      const params = (req.routeParams ?? {}) as Record<string, unknown>
      const file = `${folder || String(params.folder ?? '')}/${String(params.file ?? '')}`
      const entry = getSettingsAsset(file)
      if (!entry) {
        return textResponse('Not found', 404)
      }
      return new Response(entry.body, {
        headers: {
          'Cache-Control': 'public, max-age=86400',
          'Content-Type': entry.type,
        },
      })
    }

  return [
    { handler: settingsPage, method: 'get', path: `${base}/settings` },
    { handler: route, method: 'post', path: `${base}/route` },
    // Only POST requests are accepted by the route
    {
      handler: () => jsonResponse({ error: 'Method Not Allowed.' }, 405),
      method: 'get',
      path: `${base}/route`,
    },
    { handler: assetFile('images/icons'), method: 'get', path: `${base}/assets/images/icons/:file` },
    { handler: assetFile(''), method: 'get', path: `${base}/assets/:folder/:file` },
  ]
}

/* ---------- Helpers ---------- */

/** Query string as an object (the last value of a name wins, like aioaRequest expects) */
function searchParamsObject(req: PayloadRequest): Record<string, string> {
  const query: Record<string, string> = {}
  req.searchParams?.forEach((value, key) => {
    query[key] = value
  })
  return query
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function jsonResponse(data: object, status = 200): Response {
  return new Response(JSON.stringify(data), {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    },
    status,
  })
}

function textResponse(message: string, status: number): Response {
  return new Response(message, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
    status,
  })
}

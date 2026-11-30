/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility® - Payload CMS plugin
 * ---------------------------------------------------------------------------
 * 1. Settings: "All in One Accessibility" in the admin navigation (and the logo
 *    button in the admin header) opens <admin>/all-in-one-accessibility. It shows
 *    the settings page, served by the plugin's endpoints under <api>/aioa
 *    (src/settings/endpoints.ts), in an iframe. Signed-in admins only.
 *    The first time it opens, the website is registered for the free widget
 *    with the admin's name and email.
 *
 * 2. Widget: the website front end adds the widget script with the
 *    <AccessibilityWidget /> server component ('payload-all-in-one-accessibility/widget'),
 *    or with the script tag shown in the README.
 */

import type { Config, PayloadRequest } from 'payload'

import { AIOA_ADMIN_VIEW_PATH, AIOA_LABEL } from './settings/config.js'
import { type AccessibilityAccess, settingsEndpoints } from './settings/endpoints.js'

export type { AccessibilityAccess } from './settings/endpoints.js'

export type PayloadAllInOneAccessibilityConfig = {
  /**
   * Who may open the settings and call their route.
   * Default: any signed-in user of the admin user collection (`admin.user`).
   */
  access?: AccessibilityAccess
  /** Turn the plugin off: no endpoints, admin view, navigation link or header button */
  disabled?: boolean
  /**
   * Website the widget is registered and configured for, for example `www.example.com`.
   * Default: the host of the Payload `serverURL`, otherwise the host the admin panel was opened on.
   */
  domain?: string
  /** Show the logo button in the admin header. Default: true */
  headerButton?: boolean
  /** Show "All in One Accessibility" in the admin navigation. Default: true */
  navLink?: boolean
}

const PACKAGE = 'payload-all-in-one-accessibility'

/** Default access: signed-in users of the admin user collection */
const adminUsers: AccessibilityAccess = ({ req }: { req: PayloadRequest }) =>
  Boolean(req.user) && req.user?.collection === req.payload.config.admin?.user

export const payloadAllInOneAccessibility =
  (pluginOptions: PayloadAllInOneAccessibilityConfig = {}) =>
  (config: Config): Config => {
    if (pluginOptions.disabled) {
      return config
    }

    const access = pluginOptions.access ?? adminUsers

    // Settings page, its route and assets
    config.endpoints = [
      ...(config.endpoints ?? []),
      ...settingsEndpoints({ access, domain: pluginOptions.domain }),
    ]

    // Read by the admin view (server only: config.custom is not sent to the browser)
    config.custom = {
      ...(config.custom ?? {}),
      allInOneAccessibility: { access, domain: pluginOptions.domain },
    }

    config.admin = config.admin ?? {}
    config.admin.components = config.admin.components ?? {}
    const components = config.admin.components

    // <admin>/all-in-one-accessibility
    components.views = {
      ...(components.views ?? {}),
      allInOneAccessibility: {
        Component: `${PACKAGE}/rsc#AccessibilitySettingsView`,
        meta: {
          description: 'All in One Accessibility widget settings',
          title: AIOA_LABEL,
        },
        path: AIOA_ADMIN_VIEW_PATH,
      },
    }

    if (pluginOptions.navLink !== false) {
      components.afterNavLinks = [
        ...(components.afterNavLinks ?? []),
        `${PACKAGE}/client#AccessibilityNavLink`,
      ]
    }

    if (pluginOptions.headerButton !== false) {
      components.actions = [
        ...(components.actions ?? []),
        `${PACKAGE}/client#AccessibilityHeaderButton`,
      ]
    }

    return config
  }

export default payloadAllInOneAccessibility

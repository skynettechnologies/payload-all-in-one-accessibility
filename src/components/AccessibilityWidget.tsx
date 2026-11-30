/**
 * The All in One Accessibility widget for the website front end (React server component).
 * Put it once in the root layout of the front end, for example in <body>:
 *
 *   import { AccessibilityWidget } from 'payload-all-in-one-accessibility/widget'
 *   <AccessibilityWidget domain={process.env.NEXT_PUBLIC_SERVER_URL} />
 *
 * The widget loads the settings saved for the website by itself. With region
 * 'auto' the EU widget script is used when the website was registered from the EU.
 */

import React from 'react'

import { AIOA_WIDGET_SCRIPT_ID } from '../settings/config.js'
import { getWidgetScriptUrl, type WidgetRegion } from '../settings/widget-script.js'

export type AccessibilityWidgetProps = {
  /** false renders nothing (turns the widget off without removing the component) */
  enabled?: boolean
  /**
   * Website domain, any format ("https://www.example.com" works). Used to pick the
   * global or EU widget script. Default: NEXT_PUBLIC_SERVER_URL
   */
  domain?: string
  /** Widget script: 'auto' (default) | 'global' | 'eu' */
  region?: WidgetRegion
}

export const AccessibilityWidget = async ({
  domain = process.env.NEXT_PUBLIC_SERVER_URL || '',
  enabled = true,
  region = 'auto',
}: AccessibilityWidgetProps) => {
  if (!enabled) {
    return null
  }
  const src = await getWidgetScriptUrl({ domain, region })
  return <script defer id={AIOA_WIDGET_SCRIPT_ID} src={src} />
}

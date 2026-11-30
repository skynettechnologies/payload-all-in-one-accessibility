/**
 * ---------------------------------------------------------------------------
 * All in One Accessibility - settings page
 * ---------------------------------------------------------------------------
 * The page (views/layout.ejs) and its assets are rendered at build time
 * (scripts/build-settings-page.ts). Here the per-request values are filled in.
 */

import {
  SETTINGS_ASSETS,
  SETTINGS_PAGE_HTML,
  SETTINGS_PAGE_PLACEHOLDERS,
} from './generated/settings-page.js'
import { jsonForScript } from './helpers.js'
import type { Page } from './types.js'

/** The settings page for a website and admin (views/layout.ejs) */
export function renderSettingsPage(page: Page): string {
  const theme = page.theme === 'light' || page.theme === 'dark' ? ` data-theme="${page.theme}"` : ''

  return SETTINGS_PAGE_HTML.replace(SETTINGS_PAGE_PLACEHOLDERS.theme, () => theme)
    .replace(SETTINGS_PAGE_PLACEHOLDERS.domain, () => jsonForScript(page.domain))
    .replace(SETTINGS_PAGE_PLACEHOLDERS.name, () => jsonForScript(page.name))
    .replace(SETTINGS_PAGE_PLACEHOLDERS.email, () => jsonForScript(page.email))
}

/** A file of assets/ ("css/tokens.css"), or undefined when there is none */
export function getSettingsAsset(file: string): { body: string; type: string } | undefined {
  return Object.hasOwn(SETTINGS_ASSETS, file) ? SETTINGS_ASSETS[file] : undefined
}

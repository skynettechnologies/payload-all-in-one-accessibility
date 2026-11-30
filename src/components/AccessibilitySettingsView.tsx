/**
 * Admin view: <admin>/all-in-one-accessibility (server component).
 * The admin panel layout (navigation and header) around the settings page.
 */

import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import React from 'react'

import type { AccessibilityAccess } from '../settings/endpoints.js'

import { SettingsFrame } from './SettingsFrame.js'

export const AccessibilitySettingsView = async ({
  initPageResult,
  params,
  searchParams,
  viewActions,
}: AdminViewServerProps) => {
  const { locale, permissions, req, visibleEntities } = initPageResult

  // The same access check as the settings page endpoint (plugin option `access`, kept in config.custom)
  const custom = req.payload.config.custom?.allInOneAccessibility as
    | { access?: AccessibilityAccess }
    | undefined
  let allowed = Boolean(req.user)
  if (allowed && custom?.access) {
    try {
      allowed = Boolean(await custom.access({ req }))
    } catch {
      allowed = false
    }
  }

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user || undefined}
      // admin.components.actions (the header button), like the built-in views
      viewActions={viewActions}
      visibleEntities={visibleEntities}
    >
      <SettingsFrame allowed={allowed} />
    </DefaultTemplate>
  )
}

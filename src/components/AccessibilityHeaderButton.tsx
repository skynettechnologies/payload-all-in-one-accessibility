'use client'

/** Logo button in the admin header (admin.components.actions) that opens the settings */

import { Link, useConfig } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import React from 'react'

import { AIOA_ADMIN_VIEW_PATH, AIOA_LABEL } from '../settings/config.js'
import { AccessibilityLogo } from './AccessibilityLogo.js'

export const AccessibilityHeaderButton: React.FC = () => {
  const { config } = useConfig()
  const href = formatAdminURL({ adminRoute: config.routes.admin, path: AIOA_ADMIN_VIEW_PATH })

  return (
    <Link
      aria-label={`${AIOA_LABEL} settings`}
      className="aioa-header-button"
      href={href}
      prefetch={false}
      style={{
        alignItems: 'center',
        color: 'var(--theme-elevation-800)',
        display: 'inline-flex',
        fontSize: '0.875rem',
        gap: '0.5rem',
        padding: '0.25rem 0.5rem',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
      }}
      title={`${AIOA_LABEL} settings`}
    >
      <AccessibilityLogo size={22} />
      <span>{AIOA_LABEL}</span>
    </Link>
  )
}

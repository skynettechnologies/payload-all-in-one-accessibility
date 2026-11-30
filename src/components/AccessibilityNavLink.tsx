'use client'

/** "All in One Accessibility" in the admin navigation (admin.components.afterNavLinks) */

import { Link, NavGroup, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation.js'
import { formatAdminURL } from 'payload/shared'
import React from 'react'

import { AIOA_ADMIN_VIEW_PATH, AIOA_LABEL } from '../settings/config.js'

export const AccessibilityNavLink: React.FC = () => {
  const pathname = usePathname()
  const { config } = useConfig()

  const href = formatAdminURL({ adminRoute: config.routes.admin, path: AIOA_ADMIN_VIEW_PATH })
  const label = <span className="nav__link-label">{AIOA_LABEL}</span>

  return (
    <NavGroup label="Accessibility">
      {pathname === href ? (
        <div className="nav__link" id="nav-all-in-one-accessibility">
          <div className="nav__link-indicator" />
          {label}
        </div>
      ) : (
        <Link className="nav__link" href={href} id="nav-all-in-one-accessibility" prefetch={false}>
          {label}
        </Link>
      )}
    </NavGroup>
  )
}

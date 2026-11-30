'use client'

/**
 * The settings page inside the admin panel. The page is its own HTML document
 * (<api>/aioa/settings, src/settings/endpoints.ts), shown in an iframe so the
 * admin UI and the page never share CSS or scripts. It uses the admin panel's
 * theme: the light / dark theme the admin picked, otherwise (automatic theme)
 * the system setting, which the page follows by itself.
 */

import { SetStepNav, useConfig, useTheme } from '@payloadcms/ui'
import React from 'react'

import { AIOA_ENDPOINT_BASE, AIOA_LABEL } from '../settings/config.js'

export const SettingsFrame: React.FC<{ allowed?: boolean }> = ({ allowed = true }) => {
  const { config } = useConfig()
  const { autoMode, theme } = useTheme()

  // The theme provider reads the theme cookie after mounting (autoMode is undefined until then):
  // wait for it, so the page loads once, in the right theme
  const themeKnown = typeof (autoMode as boolean | undefined) === 'boolean'

  // ?theme= only for a theme the admin picked; in automatic mode the page follows the system setting
  const src = `${config.serverURL || ''}${config.routes.api}${AIOA_ENDPOINT_BASE}/settings${
    autoMode ? '' : `?theme=${theme}`
  }`

  return (
    <div
      className="aioa-settings-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100dvh - var(--app-header-height, 0px))',
        minHeight: 480,
      }}
    >
      <SetStepNav nav={[{ label: AIOA_LABEL }]} />
      {!allowed ? (
        <p style={{ margin: 'calc(var(--base) * 2) var(--gutter-h)' }}>
          Only admins can change the {AIOA_LABEL} settings.
        </p>
      ) : themeKnown ? (
        <iframe
          src={src}
          style={{
            backgroundColor: 'var(--theme-bg)',
            border: 0,
            colorScheme: autoMode ? 'light dark' : theme,
            display: 'block',
            flex: 1,
            width: '100%',
          }}
          title={`${AIOA_LABEL} settings`}
        />
      ) : null}
    </div>
  )
}

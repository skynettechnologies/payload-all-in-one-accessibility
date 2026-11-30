import React from 'react'

import { AIOA_LOGO_PATH } from '../settings/config.js'

/** The All in One Accessibility logo (the same artwork as the settings page header) */
export const AccessibilityLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg
    aria-hidden="true"
    focusable="false"
    height={size}
    style={{ flexShrink: 0 }}
    viewBox="0 0 81.296 81.296"
    width={size}
  >
    <circle cx="40.648" cy="40.648" fill="#420083" r="40.648" />
    <path d={AIOA_LOGO_PATH} fill="#fff" transform="translate(6.249 6.244)" />
  </svg>
)

'use client'
import { useConfig } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { useModal } from '@payloadcms/ui'
import React from 'react'
import { CustomPluginModal } from './CustomPluginModal.js' // If it's TypeScript

export const BeforeDashboardClient: React.FC = () => {
  const { openModal } = useModal()
  const modalId = 'aioa-plugin-modal'

  return (
    <div
      onClick={() => openModal(modalId)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        cursor: 'pointer',
        padding: '0.5rem 1rem',
        borderRadius: '6px',
        userSelect: 'none',
        color: 'var(--theme-elevation-800)', // adapts to light/dark
        fontSize: '0.9rem',
      }}
    >
      <img
        src="https://sanity.skynettechnologies.us/assets/images/aioa-icon-type-1.svg"
        alt="AIOA Icon"
        width={20}
        height={20}
        style={{
          filter: 'invert(0%)', // Light mode default
          transition: 'filter 0.2s ease',
        }}
        className="aioa-icon"
      />
      <span>All in One Accessibility</span>
      <CustomPluginModal />
      <style jsx>{`
        @media (prefers-color-scheme: dark) {
          .aioa-icon {
            filter: invert(100%);
          }
        }
      `}</style>
    </div>
  )
}

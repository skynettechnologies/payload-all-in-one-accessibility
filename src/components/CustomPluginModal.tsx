'use client'

import React from 'react'
import { Modal, useModal } from '@payloadcms/ui'
import HomePage from './plugin.js'

export const CustomPluginModal: React.FC = () => {
  const { isModalOpen, closeModal } = useModal()
  const modalId = 'aioa-plugin-modal'

  return (
    <Modal
      slug={modalId}
      className="aioa-plugin-modal"
      title="All in One Accessibility"
      open={isModalOpen(modalId)}
      onClose={() => closeModal(modalId)}
      style={{
        width: '50%',
        maxWidth: '50%',
        backgroundColor: '#ffffff',
        color: '#000000',
        borderRadius: '8px',
        padding: '24px',
        zIndex: 1000,
      }}
    >
      <HomePage />
    </Modal>
  )
}

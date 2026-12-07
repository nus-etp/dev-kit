'use client'

import { useSyncExternalStore } from 'react'

import { useRouter } from 'next/navigation'

import { Button } from '@opengovsg/oui'

const subscribeToHistory = (onHistoryChange: () => void) => {
  window.addEventListener('popstate', onHistoryChange)

  return () => {
    window.removeEventListener('popstate', onHistoryChange)
  }
}

const getCanGoBack = () => window.history.length > 1

const getServerCanGoBack = () => false

export const GoBackButton = () => {
  const router = useRouter()

  const canGoBack = useSyncExternalStore(
    subscribeToHistory,
    getCanGoBack,
    getServerCanGoBack
  )

  if (!canGoBack) {
    return null
  }

  const handleBack = () => {
    router.back()
  }

  return (
    <Button onPress={handleBack} color="neutral">
      Go Back
    </Button>
  )
}

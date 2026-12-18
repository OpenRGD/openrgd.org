'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** After Next commits a path, inform the existing CMP. No URL, ID, consent
 * flag, Google command, storage or transport authority crosses this port.
 * The widget independently observes the current path and deduplicates.
 */
export default function EcmNavigation() {
  const pathname = usePathname()
  useEffect(() => {
    if (!pathname) return
    const owner = (window as Window & { ECM?: { notifyNavigation?: () => void } }).ECM
    owner?.notifyNavigation?.()
  }, [pathname])
  return null
}

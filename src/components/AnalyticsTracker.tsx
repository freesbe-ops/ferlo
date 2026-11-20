import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useUtmParams } from '../hooks/useUtmParams'

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}

/**
 * SPA analytics bridge with Google Tag Manager.
 *
 * GTM's GA4 tag only sends the page_view of the first load. On every
 * client-side route change this pushes `virtual_page_view` to the dataLayer,
 * which the container turns into a GA4 `page_view` (trigger: Custom Event =
 * virtual_page_view).
 *
 * The first render is skipped on purpose: the GA4 configuration tag already
 * reports the landing page, so pushing it again would double count it.
 *
 * It also keeps the marketing attribution (UTM/gclid) alive across internal
 * navigation — see useUtmParams.
 */
export default function AnalyticsTracker() {
  const location = useLocation()
  const isFirstRender = useRef(true)

  useUtmParams()

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'virtual_page_view',
      page_path: location.pathname + location.search,
      page_title: document.title,
    })
  }, [location.pathname, location.search])

  return null
}

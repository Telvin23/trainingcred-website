// Google Analytics 4, loaded only after the visitor accepts (see ConsentBanner in Layout.jsx and the privacy policy).
// The Measurement ID lives in src/data/site.js (SITE.gaId). Empty = no analytics and no banner.
import { SITE } from '../data/site.js'

const KEY = 'ws-consent'
let loaded = false

export const gaEnabled = () => !!SITE.gaId

export function getConsent() {
  try { return window.localStorage.getItem(KEY) } catch { return null }
}

export function setConsent(value) {
  try { window.localStorage.setItem(KEY, value) } catch { /* private mode */ }
  if (value === 'yes') loadGa()
}

export function loadGa() {
  if (loaded || !SITE.gaId || typeof window === 'undefined') return
  loaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer.push(arguments) } // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date())
  window.gtag('config', SITE.gaId) // GA4 enhanced measurement counts page changes in this single-page site
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(SITE.gaId)
  document.head.appendChild(s)
}

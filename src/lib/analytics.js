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

// Cloudflare Web Analytics: counts every visit without cookies or browser storage, so it needs no consent banner.
// The token lives in src/data/site.js (SITE.cfBeacon). Empty = not loaded.
let cfLoaded = false
export function loadCf() {
  if (cfLoaded || !SITE.cfBeacon || typeof window === 'undefined') return
  cfLoaded = true
  const s = document.createElement('script')
  s.defer = true
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: SITE.cfBeacon, spa: true }))
  document.body.appendChild(s)
}

// Taps on WhatsApp and phone links, on any page. Sent only when Google Analytics was accepted and loaded.
let watching = false
export function watchContactTaps() {
  if (watching || typeof document === 'undefined') return
  watching = true
  document.addEventListener('click', (e) => {
    const href = e.target.closest?.('a[href]')?.getAttribute('href') || ''
    const method = href.startsWith('https://wa.me/') ? 'whatsapp' : href.startsWith('tel:') ? 'call' : ''
    if (method && window.gtag) window.gtag('event', 'contact_click', { method, page_path: window.location.pathname })
  }, true)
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

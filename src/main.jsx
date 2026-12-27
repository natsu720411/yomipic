import { GA4_MEASUREMENT_ID } from './analytics.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'
import './enhancements.css'

const root = document.getElementById('root')
const legalPaths = new Set(['/privacy', '/terms', '/contact'])

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

function syncRouteMode() {
  const path = currentPath()
  document.body.dataset.yomipicRoute = path.startsWith('/ranking/')
    ? 'ranking'
    : legalPaths.has(path)
      ? 'legal'
      : 'home'
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, { once: true })
}

function enhanceFooterAndReviews() {
  const footer = document.querySelector('.footer-links')
  if (footer && !footer.querySelector('[data-yomipic-legal-link]')) {
    const links = [
      ['/privacy', 'プライバシー'],
      ['/terms', '利用規約'],
      ['/contact', 'お問い合わせ・通報'],
    ]

    for (const [href, label] of links) {
      const a = document.createElement('a')
      a.href = href
      a.textContent = label
      a.dataset.yomipicLegalLink = 'true'
      footer.appendChild(a)
    }
  }

  const ranking = document.querySelector('#ranking')
  const grid = ranking?.querySelector('.ranking-grid')
  const oldMore = ranking?.querySelector('.ranking-more-link')

  if (document.body.dataset.yomipicRoute === 'ranking') {
    oldMore?.remove()
  } else if (grid && !oldMore) {
    const active = ranking.querySelector('.type-switch .active')?.textContent?.trim()
    const isNovel = active === '小説'
    const link = document.createElement('a')
    link.className = 'ranking-more-link'
    link.href = isNovel ? '/ranking/novel' : '/ranking/manga'
    link.textContent = `${isNovel ? '小説' : '漫画'}ランキングを30位まで見る →`
    grid.insertAdjacentElement('afterend', link)
  }

  document.querySelectorAll('.review-card, .detail-review-item').forEach((card) => {
    if (card.querySelector('.report-review-link')) return

    const detailTitle = document.querySelector('.detail-main h1')?.textContent?.trim()
    const feedTitle = card.querySelector('.review-work strong')?.textContent?.trim()
    const workTitle = feedTitle || detailTitle || '作品'
    const excerpt = card.querySelector('p')?.textContent?.trim().slice(0, 80) || ''
    const target = `${workTitle}${excerpt ? `：${excerpt}` : ''}`

    const link = document.createElement('a')
    link.className = 'report-review-link'
    link.href = `/contact?report=${encodeURIComponent(target)}`
    link.textContent = 'この感想を通報'
    card.appendChild(link)
  })

  const related = document.querySelector('.detail-related-links')
  if (related && !related.querySelector('.detail-ranking-link')) {
    const isNovel = currentPath().startsWith('/series/novel/') || document.querySelector('.detail-type')?.textContent?.includes('小説')
    const link = document.createElement('a')
    link.className = 'detail-ranking-link'
    link.href = isNovel ? '/ranking/novel' : '/ranking/manga'
    link.innerHTML = `<span>RANKING</span><strong>${isNovel ? '小説' : '漫画'}ランキング30位まで見る</strong><small>ほかの人気作品を探す</small>`
    related.appendChild(link)
  }
}

syncRouteMode()

if (!window.__yomipicHistoryEnhanced) {
  window.__yomipicHistoryEnhanced = true
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method].bind(history)
    history[method] = (...args) => {
      const result = original(...args)
      syncRouteMode()
      requestAnimationFrame(enhanceFooterAndReviews)

      return result
    }
  }
  window.addEventListener('popstate', () => {
    syncRouteMode()
    requestAnimationFrame(enhanceFooterAndReviews)
  })
}

function reportWebVital(name, value) {
  if (typeof window.gtag !== 'function' || !Number.isFinite(value)) return
  window.gtag('event', 'web_vital', {
    send_to: GA4_MEASUREMENT_ID,
    metric_name: name,
    metric_value: Math.round(value * 1000) / 1000,
    event_category: 'Web Vitals',
    non_interaction: true,
  })
}

if ('PerformanceObserver' in window && !window.__yomipicVitalsInitialized) {
  window.__yomipicVitalsInitialized = true
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      const last = entries[entries.length - 1]
      if (last) window.__yomipicLcp = last.startTime
    })
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })

    let cls = 0
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) cls += entry.value
      }
      window.__yomipicCls = cls
    })
    clsObserver.observe({ type: 'layout-shift', buffered: true })

    const inpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__yomipicInp = Math.max(window.__yomipicInp || 0, entry.duration || 0)
      }
    })
    try { inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 40 }) } catch {}

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden' || window.__yomipicVitalsSent) return
      window.__yomipicVitalsSent = true
      reportWebVital('LCP', window.__yomipicLcp)
      reportWebVital('CLS', window.__yomipicCls)
      reportWebVital('interaction_max_duration', window.__yomipicInp)
    })
  } catch {}
}

async function boot() {
  const {default: Page}=legalPaths.has(currentPath())?await import('./LegalPage.jsx'):await import('./App.jsx')
  root.replaceChildren()
  ReactDOM.createRoot(root).render(<React.StrictMode><Page/></React.StrictMode>)
}
boot().catch(error=>{console.error('YomiPic startup failed',error)})
 
let enhancementFrame = 0
const observer = new MutationObserver(() => {
  if (enhancementFrame) return
  enhancementFrame = requestAnimationFrame(() => { enhancementFrame = 0; enhanceFooterAndReviews() })
})
observer.observe(root, { childList: true, subtree: true })
requestAnimationFrame(enhanceFooterAndReviews)


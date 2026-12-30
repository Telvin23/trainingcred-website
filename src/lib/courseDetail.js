// Full outline (summary, outcomes, audience, modules ...) of a course imported from trainingcred.com.
// Prerendered pages carry it in <script id="course-detail">; client-side navigation fetches
// /course-data/<slug>.json. Courses written in courses.js already have everything and skip this.
import { useEffect, useState } from 'react'

const CACHE = new Map()

function embedded(slug) {
  if (typeof document === 'undefined') return globalThis.__COURSE_DETAIL__?.[slug] || null
  const el = document.getElementById('course-detail')
  if (el && el.dataset.slug === slug) { try { return JSON.parse(el.textContent) } catch { /* ignore */ } }
  return null
}

export function useCourseDetail(course) {
  const slug = course?.slug
  const need = !!course?.imported
  const [state, setState] = useState(() => (need ? { slug, data: CACHE.get(slug) || embedded(slug) } : null))
  const current = state && state.slug === slug ? state.data : need ? CACHE.get(slug) || null : null
  useEffect(() => {
    if (!need) return
    if (current) { CACHE.set(slug, current); return }
    let live = true
    fetch(`/course-data/${slug}.json`).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!live || !d) return
      CACHE.set(slug, d); setState({ slug, data: d })
    }).catch(() => {})
    return () => { live = false }
  }, [slug, need, current])
  if (!need) return { course, detail: null, loading: false }
  if (!current) return { course, detail: null, loading: true }
  return {
    detail: current,
    loading: false,
    course: Object.assign(Object.create(Object.getPrototypeOf(course)), course, {
      summary: current.summary,
      outcomes: current.outcomes.filter(Boolean),
      audience: current.audience.filter((a) => a && a !== 'Anyone'),
      modules: current.modules.map((t) => (typeof t === 'string' ? { title: t, text: '' } : { title: t.title, text: t.text || '' })),
    }),
  }
}

// Module text written as "topic; topic; topic." is shown as a list.
export const moduleTopics = (text) => {
  const list = String(text || '').split(';').map((t) => t.trim().replace(/\.$/, '')).filter(Boolean)
  return list.length > 1 ? list : []
}
// "Contract Risk Allocation" is a skill; "Assess the risk in a contract" is something you can do. The heading differs.
export const areSkills = (list) => list.length > 0 && list.filter((o) => !/\s[a-z]/.test(o)).length > list.length / 2
export const tidySkill = (s) => s.replace(/(\s)(And|Of|For|In|To|With|The|On|By|From)(?=\s)/g, (m, a, w) => a + w.toLowerCase())
// Long audience notes list one role per sentence: first sentence = introduction, the rest = the list.
export const audienceNotes = (text) => {
  const s = String(text || '').replace(/([a-z0-9)]\.)\s+(?=[A-Z])/g, '$1\n').split('\n').map((t) => t.trim()).filter(Boolean)
  return s.length >= 5 ? { intro: s[0], roles: s.slice(1).map((t) => t.replace(/\.$/, '')) } : { intro: String(text || ''), roles: [] }
}

export const detailScript = (slug, data) => JSON.stringify(data).replace(/</g, '\\u003c')

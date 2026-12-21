// Topic landing pages (/oil-and-gas-training, /cro-training ...): one template, content in src/data/topics.js.
// Built for searches where Google already shows WeSkill on page 2: a page that answers the search,
// groups the matching courses, shows fees and answers the usual questions (FAQ rich results).
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Users, Building2, Monitor } from 'lucide-react'
import { Seo, crumbsLd, faqLd } from '../lib/seo.jsx'
import { SITE, waLink } from '../data/site.js'
import { COURSES, feeFor } from '../data/courses.js'
import { TOPICS } from '../data/topics.js'
import { money } from '../lib/util.js'
import { PageHero, SectionHead } from '../components/Layout.jsx'
import { CourseGrid, FaqList, CheckItem } from '../components/Bits.jsx'

const SHOW = 6
const cache = new Map()
export function topicCourses(t) {
  if (cache.has(t.slug)) return cache.get(t.slug)
  const all = COURSES.filter((c) => t.inc.test(c.title) && !t.exc.test(c.title))
  const grouped = Object.fromEntries(t.groups.map((g) => [g.id, []]))
  for (const c of all) grouped[t.groups.find((g) => g.re.test(c.title)).id].push(c)
  const out = { all, grouped }
  cache.set(t.slug, out)
  return out
}

export default function Topic({ t }) {
  const { all, grouped } = topicCourses(t)
  const groups = t.groups.filter((g) => grouped[g.id].length)
  const path = `/${t.slug}`
  const label = t.label || t.name.replace(/ training$/i, '').toLowerCase()
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Courses', path: '/courses' }, { name: t.name, path }]
  const nbo = money(feeFor('nairobi'))
  const online = money(feeFor(null))
  const feeAnswer = `A 5 or 10-day classroom course in Nairobi is ${nbo} per participant and live online is ${online}. Other cities have their own fee, shown on each date. Organisations sending a team can ask for an in-house quote.`
  const faqs = [
    ...t.faqs.map((f) => (f.a === 'FEE' ? { q: f.q, a: feeAnswer } : f)),
    ...(t.faqs.some((f) => f.a === 'FEE') ? [] : [{ q: `How much does ${label} training cost?`, a: feeAnswer }]),
    { q: 'Do I get a certificate?', a: 'Yes. Participants who attend at least 80% of the sessions receive a WeSkill certificate of completion.' },
    { q: 'Can you train our whole team in-house?', a: 'Yes. Any of these courses can run at your offices in Kenya or across Africa and the Middle East, or online for your team only, with examples from your sector.' },
    { q: `When is the next ${label} course?`, a: 'New classroom and live online dates start every Monday. Open any course below to see its next dates and book a seat, or see the full training calendar.' },
  ]
  const others = TOPICS.filter((x) => x.slug !== t.slug)
  return (
    <>
      <Seo title={t.seoTitle} path={path}
        description={`${t.lede} ${all.length} courses, 5 or 10 days: Nairobi ${nbo} or live online ${online}, certificate included.`}
        jsonLd={[crumbsLd(crumbs), faqLd(faqs), {
          '@context': 'https://schema.org', '@type': 'ItemList', name: t.name,
          itemListElement: all.slice(0, 60).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/courses/${c.slug}` })),
        }]} />
      <PageHero crumbs={crumbs} eyebrow={t.eyebrow} title={t.h1} intro={`${t.lede} Classroom in Nairobi and across Africa and the Middle East, or live online, 5 or 10 days.`}>
        <div className="flex flex-wrap gap-2">
          <a href="#courses" className="btn-primary">See the {all.length} courses<ArrowRight size={17} aria-hidden="true" /></a>
          <Link to="/for-teams" className="btn-glass">Train your team in-house</Link>
        </div>
      </PageHero>

      <section>
        <div className="wrap grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[[BookOpen, `${all.length} courses`, `${groups.length} topic areas`],
            [Building2, `${nbo} in Nairobi`, 'Classroom, 5 or 10 days'],
            [Monitor, `${online} live online`, 'Join from anywhere'],
            [Users, 'In-house for teams', 'At your offices, any sector']].map(([I, a, b]) => (
            <div key={a} className="card flex items-center gap-3 p-5">
              <I size={26} className="flex-none text-brand" aria-hidden="true" />
              <span><span className="block text-[17px] font-extrabold">{a}</span><span className="text-sm text-muted">{b}</span></span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="wrap pb-6">
          <div className="mx-auto max-w-[860px] text-[16px] leading-[1.75] text-muted">
            <h2 className="text-2xl font-extrabold text-fg">{t.name} that fits how your organisation works</h2>
            {t.body.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
          </div>
          <nav aria-label={`${t.name} topics`} className="mx-auto mt-6 flex max-w-[860px] flex-wrap gap-2">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-fg no-underline hover:border-[#F59E0B]">{g.title} ({grouped[g.id].length})</a>
            ))}
          </nav>
        </div>
      </section>

      <section id="courses">
        <div className="wrap flex flex-col gap-14 py-10">
          {groups.map((g) => (
            <div key={g.id} id={g.id} className="scroll-mt-28">
              <SectionHead title={g.title} intro={g.text}
                action={grouped[g.id].length > SHOW ? <Link to={`/courses?q=${encodeURIComponent(g.q)}`} className="btn-glass">See more ({grouped[g.id].length})<ArrowRight size={17} aria-hidden="true" /></Link> : null} />
              <CourseGrid courses={grouped[g.id].slice(0, SHOW)} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="wrap grid gap-8 py-12 lg:grid-cols-2">
          <div>
            <h2 className="m-0 text-2xl font-extrabold">Who these courses are for</h2>
            <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
              {t.audience.map((a) => <CheckItem key={a}>{a}</CheckItem>)}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="m-0 text-xl font-extrabold">Need a course for your team?</h2>
            <p className="mt-2 text-muted">Tell us your sector, how many people and the dates that suit you. We will send you a programme and a quote.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/for-teams" className="btn-primary">Request a team quote</Link>
              <a href={waLink(`Hello WeSkill, I would like to ask about your ${label} courses.`)} target="_blank" rel="noopener noreferrer" className="btn-glass">Ask on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap pb-12">
          <h2 className="mb-5 text-2xl font-extrabold">{t.name}: questions people ask</h2>
          <FaqList faqs={faqs} />
        </div>
      </section>

      <section>
        <div className="wrap pb-16">
          <h2 className="mb-4 text-xl font-extrabold">Other popular training topics</h2>
          <div className="flex flex-wrap gap-2">
            <Link to="/cyber-security-courses" className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-fg no-underline hover:border-[#F59E0B]">Cyber security courses</Link>
            {others.map((x) => <Link key={x.slug} to={`/${x.slug}`} className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-fg no-underline hover:border-[#F59E0B]">{x.name}</Link>)}
          </div>
        </div>
      </section>
    </>
  )
}
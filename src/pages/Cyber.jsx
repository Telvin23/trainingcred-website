// /cyber-security-courses - landing page for "cyber security courses" searches (Nairobi, Kenya and online).
// Groups every cybersecurity course in the catalogue by what people search for: ISO 27001 and NIST,
// ethical hacking, SOC and incident response, digital forensics, cloud and network security, cyber risk.
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Users, Building2, Monitor } from 'lucide-react'
import { Seo, crumbsLd, faqLd } from '../lib/seo.jsx'
import { SITE, waLink } from '../data/site.js'
import { COURSES, feeFor } from '../data/courses.js'
import { money } from '../lib/util.js'
import { PageHero, SectionHead } from '../components/Layout.jsx'
import { CourseGrid, FaqList, CheckItem } from '../components/Bits.jsx'

const CYBER = /cyber|hacking|penetration|forensic|27001|27002|27005|27033|\bisms\b|\bnist\b|ciso|information security|network security|\bsoc\b|siem|threat|malware|ransomware|cloud security|incident response|security operations|zero trust|devsecops|api security|vulnerability assessment|application vulnerability|enterprise vulnerability/i
const NOT_CYBER = /growth hacking|forensic accounting|fraud examination|forensic audit|forensic procurement|policing|food|national security|homeland|social security|maritime|aviation security|physical security|threatened species|climate|rural|consumer|disaster|mechanism/i

const GROUPS = [
  { id: 'iso-27001-nist-governance', title: 'ISO 27001, NIST and cyber governance', q: '27001', more: 'All ISO 27001 and governance courses',
    text: 'Lead implementer and lead auditor courses for ISO/IEC 27001, the NIST Cybersecurity Framework 2.0, COBIT and SOC 2, plus cyber governance for CISOs, boards and executives.',
    re: /27001|27002|27005|27033|\bisms\b|\bnist\b|cobit|ciso|soc 2|governance|board|executive|leadership|metrics|insurance|quantif|compliance|audit/i },
  { id: 'ethical-hacking-penetration-testing', title: 'Ethical hacking and penetration testing', q: 'penetration', more: 'All ethical hacking courses',
    text: 'Hands-on offensive security: reconnaissance, vulnerability assessment, exploitation, web and network penetration testing, and writing a findings report management can act on.',
    re: /hack|penetration|vulnerab|red team|exploit/i },
  { id: 'soc-threat-intelligence-incident-response', title: 'SOC, threat intelligence and incident response', q: 'threat', more: 'All threat and incident courses',
    text: 'Run a security operations centre: SIEM and detection engineering, threat hunting and intelligence, ransomware readiness, and leading an incident from first alert to lessons learned.',
    re: /\bsoc\b|security operations|siem|threat|incident|ransomware|malware|detection/i },
  { id: 'digital-forensics-cybercrime', title: 'Digital forensics and cybercrime investigation', q: 'forensics', more: 'All forensics courses',
    text: 'Collect and preserve digital evidence, keep the chain of custody, investigate cybercrime and fraud in digital banking, and present findings that stand up in court.',
    re: /forensic|cybercrime|cyber crime|investigation|chain of custody|cyber law/i },
  { id: 'cloud-network-security', title: 'Cloud, network and application security', q: 'cloud security', more: 'All cloud security courses',
    text: 'Secure cloud and SaaS platforms, networks, identities and APIs: zero trust, cloud security posture management, secure migration and IoT and 5G security.',
    re: /cloud|network|api|application|devsecops|iot|identity|zero trust|endpoint|5g|infrastructure/i },
  { id: 'cyber-risk-resilience', title: 'Cyber risk, resilience and awareness', q: 'cyber risk', more: 'All cyber risk courses',
    text: 'Cyber risk assessment and management, business continuity and recovery, data protection, and awareness and phishing defence for staff, banks, public institutions and SMEs.',
    re: /./ },
]

const ALL_CYBER = COURSES.filter((c) => CYBER.test(c.title) && !NOT_CYBER.test(c.title))
const GROUPED = (() => {
  const out = Object.fromEntries(GROUPS.map((g) => [g.id, []]))
  for (const c of ALL_CYBER) { const g = GROUPS.find((x) => x.re.test(c.title)); out[g.id].push(c) }
  return out
})()
const SHOW = 6

const FAQS = [
  { q: 'Which cyber security courses do you offer in Nairobi?',
    a: `We run ${ALL_CYBER.length} cyber security courses: ISO/IEC 27001 lead implementer and lead auditor, NIST Cybersecurity Framework, ethical hacking and penetration testing, SOC and SIEM, threat intelligence, incident response, digital forensics, cloud security, and cyber governance for boards and executives. Each runs as a 5 or 10-day classroom course in Nairobi and other cities, or live online.` },
  { q: 'How much does a cyber security course cost?',
    a: `A 5 or 10-day classroom course in Nairobi is ${money(feeFor('nairobi'))} per participant and live online is ${money(feeFor(null))}. Other cities have their own fee, shown on each date. Organisations sending a team can ask for an in-house quote.` },
  { q: 'Are these courses for beginners or for IT professionals?',
    a: 'Both. Foundation courses such as Cybersecurity Foundations and Cybersecurity Awareness suit managers and staff without a technical background. Ethical hacking, SOC, forensics and cloud security courses are for IT and security teams, and the governance courses are written for CISOs, risk and audit teams, boards and executives.' },
  { q: 'Do I get a certificate?',
    a: 'Yes. Participants who attend at least 80% of the sessions receive a WeSkill certificate of completion.' },
  { q: 'Can you train our whole team in-house?',
    a: 'Yes. Any of these courses can run at your offices in Kenya or across Africa and the Middle East, or online for your team only, with examples taken from your sector: banking, government, telecoms, energy or NGOs.' },
  { q: 'When is the next cyber security course?',
    a: 'New classroom and live online dates start every Monday. Open any course below to see its next dates and book a seat, or see the full training calendar.' },
]

export default function Cyber() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Courses', path: '/courses' }, { name: 'Cyber security courses', path: '/cyber-security-courses' }]
  return (
    <>
      <Seo title="Cyber Security Courses in Nairobi, Kenya & Online"
        path="/cyber-security-courses"
        description={`${ALL_CYBER.length} cyber security courses in Nairobi and live online: ISO 27001, NIST, ethical hacking, SOC, incident response, digital forensics and cloud security. 5 or 10 days, from ${money(feeFor(null))}.`}
        jsonLd={[crumbsLd(crumbs), faqLd(FAQS), {
          '@context': 'https://schema.org', '@type': 'ItemList', name: 'Cyber security courses',
          itemListElement: ALL_CYBER.slice(0, 60).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/courses/${c.slug}` })),
        }]} />
      <PageHero crumbs={crumbs} eyebrow="ICT, Digital, AI & Cybersecurity" title="Cyber security courses in Nairobi, Kenya and online"
        intro={`${ALL_CYBER.length} practical cyber security training courses for IT teams, security professionals, auditors and leaders. Classroom in Nairobi and across Africa and the Middle East, or live online, 5 or 10 days.`}>
        <div className="flex flex-wrap gap-2">
          <a href="#courses" className="btn-primary">See the courses<ArrowRight size={17} aria-hidden="true" /></a>
          <Link to="/for-teams" className="btn-glass">Train your team in-house</Link>
        </div>
      </PageHero>

      <section>
        <div className="wrap grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[[ShieldCheck, `${ALL_CYBER.length} courses`, 'From awareness to lead implementer'],
            [Building2, `${money(feeFor('nairobi'))} in Nairobi`, 'Classroom, 5 or 10 days'],
            [Monitor, `${money(feeFor(null))} live online`, 'Join from anywhere'],
            [Users, 'In-house for teams', 'At your offices, any sector']].map(([I, t, s]) => (
            <div key={t} className="card flex items-center gap-3 p-5">
              <I size={26} className="flex-none text-brand" aria-hidden="true" />
              <span><span className="block text-[17px] font-extrabold">{t}</span><span className="text-sm text-muted">{s}</span></span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="wrap pb-6">
          <div className="mx-auto max-w-[860px] text-[16px] leading-[1.75] text-muted">
            <h2 className="text-2xl font-extrabold text-fg">Cyber security training that fits how your organisation works</h2>
            <p>Kenya's banks, telecoms, government agencies and NGOs face more attacks every year, and the Data Protection Act, 2019 and the Computer Misuse and Cybercrimes Act, 2018 expect them to show they protect the data they hold. Our cyber security courses are short and practical: each module ends with an exercise on a real scenario, and you leave with templates, checklists and a plan you can use at work the following week.</p>
            <p>Choose by what you need to do: build an information security management system to ISO/IEC 27001, test your own defences with ethical hacking, run a security operations centre, investigate an incident, secure your cloud, or explain cyber risk to your board.</p>
          </div>
          <nav aria-label="Cyber security topics" className="mx-auto mt-6 flex max-w-[860px] flex-wrap gap-2">
            {GROUPS.filter((g) => GROUPED[g.id].length).map((g) => (
              <a key={g.id} href={`#${g.id}`} className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-fg no-underline hover:border-[#F59E0B]">{g.title} ({GROUPED[g.id].length})</a>
            ))}
          </nav>
        </div>
      </section>

      <section id="courses">
        <div className="wrap flex flex-col gap-14 py-10">
          {GROUPS.filter((g) => GROUPED[g.id].length).map((g) => (
            <div key={g.id} id={g.id} className="scroll-mt-28">
              <SectionHead title={g.title} intro={g.text}
                action={GROUPED[g.id].length > SHOW ? <Link to={`/courses?category=ict-digital-ai&q=${encodeURIComponent(g.q)}`} className="btn-glass">{g.more}<ArrowRight size={17} aria-hidden="true" /></Link> : null} />
              <CourseGrid courses={GROUPED[g.id].slice(0, SHOW)} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="wrap grid gap-8 py-12 lg:grid-cols-2">
          <div>
            <h2 className="m-0 text-2xl font-extrabold">Who our cyber security courses are for</h2>
            <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
              {['IT, network and systems administrators', 'Security analysts, SOC teams and incident responders', 'CISOs, information security and risk managers', 'Internal auditors, IT auditors and compliance officers', 'Data protection officers and legal teams', 'Board members and executives who oversee cyber risk'].map((t) => <CheckItem key={t}>{t}</CheckItem>)}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="m-0 text-xl font-extrabold">Need a course for your team?</h2>
            <p className="mt-2 text-muted">Tell us your sector, how many people and the dates that suit you. We will send you a programme and a quote.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/for-teams" className="btn-primary">Request a team quote</Link>
              <a href={waLink('Hello WeSkill, I would like to ask about your cyber security courses.')} target="_blank" rel="noopener noreferrer" className="btn-glass">Ask on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap pb-16">
          <h2 className="mb-5 text-2xl font-extrabold">Cyber security courses: questions people ask</h2>
          <FaqList faqs={FAQS} />
        </div>
      </section>
    </>
  )
}

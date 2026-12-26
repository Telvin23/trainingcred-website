import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldCheck, Phone, Mail, MapPin, Clock, MessageCircle, Building2, Route, Users, Target, ClipboardList, Presentation } from 'lucide-react'
import { Seo, crumbsLd, faqLd, orgLd } from '../lib/seo.jsx'
import { SITE, GENERAL_FAQS, ADVISORY, WHY, waLink } from '../data/site.js'
import { PageHero } from '../components/Layout.jsx'
import { FaqList } from '../components/Bits.jsx'
import EnquiryForm from '../components/EnquiryForm.jsx'

export function ForTeams() {
  const [params] = useSearchParams()
  const [topic, setTopic] = useState('')
  useEffect(() => { setTopic(params.get('topic') || '') }, [params])
  return (
    <>
      <Seo title="In-house Training and Learning Pathways for Teams" path="/for-teams" description="Run any WeSkill course privately for your team, on your dates, in your city or online. Group rates, tailored content and learning pathways. Quote within one working day."
        jsonLd={crumbsLd([{ name: 'Home', path: '/' }, { name: 'For Teams', path: '/for-teams' }])} />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'For Teams', path: '/for-teams' }]} eyebrow="For organisations" title="Training built around your team"
        intro="Any course can run in-house on your dates, in your city or online, adapted to your sector and goals. Five or more people from one organisation also get group rates on public dates.">
        <a href="#quote" className="btn-amber mt-2 self-start">Request a team quote</a>
      </PageHero>
      <section>
        <div className="wrap grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {[[Building2, 'In-house courses', 'Any course, delivered privately at your premises, a venue of your choice or online.'], [Route, 'Learning pathways', 'A sequence of courses that builds one capability over several months.'], [Users, 'Group bookings', 'Five or more people on public dates, with one invoice and group rates.'], [Target, 'Tailored content', 'Your cases, your policies and your systems built into the exercises.']].map(([I, t, d]) => (
            <div key={t} className="card p-5"><I size={26} className="text-brand" aria-hidden="true" /><h2 className="m-0 mt-3 text-[17px] font-extrabold">{t}</h2><p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-muted">{d}</p></div>
          ))}
        </div>
      </section>
      <section>
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="h2 m-0">How a team programme works</h2>
            <ol className="m-0 mt-5 flex list-none flex-col gap-4 p-0">
              {['Tell us the topic, team size, dates and location.', 'We propose an outline, trainer and fee within one working day.', 'We adapt the content after a short call with your team lead.', 'We deliver, assess participants and send a short training report.'].map((t, n) => (
                <li key={t} className="flex gap-3.5"><span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary font-extrabold text-[#111827]">{n + 1}</span><span className="pt-1.5 text-[15.5px]">{t}</span></li>
              ))}
            </ol>
          </div>
          <div id="quote" className="card scroll-mt-28 p-5 sm:p-7">
            <h2 className="m-0 mb-1 text-[22px] font-extrabold">Request a team quote</h2>
            <p className="m-0 mb-5 text-[14.5px] text-muted">We reply within one working day.</p>
            <EnquiryForm key={topic} type="team" fields={['organisation', 'jobTitle', 'country', 'participants', 'topic', 'preferredDates', 'preferredCity', 'message']}
              extra={{ topic, defaultParticipants: 10 }} submitLabel="Request my quote" summary="I would like a quote for team training." />
          </div>
        </div>
      </section>
    </>
  )
}

export function Advisory() {
  return (
    <>
      <Seo title="Advisory Services" path="/advisory" description="Advisory services for consequential decisions: strategy, monitoring and evaluation, financial management, procurement, HR and climate." />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Advisory', path: '/advisory' }]} eyebrow="Advisory" title="Advisory services for consequential decisions"
        intro="Practical support from practitioners for the decisions that shape your organisation, from strategy and evaluation to systems and policies." />
      <section>
        <div className="wrap grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
          {ADVISORY.map((a) => (
            <div key={a.title} className="card p-5"><ClipboardList size={24} className="text-brand" aria-hidden="true" /><h2 className="m-0 mt-3 text-[17px] font-extrabold">{a.title}</h2><p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-muted">{a.text}</p></div>
          ))}
        </div>
      </section>
      <section>
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_1.2fr]">
          <div><h2 className="h2 m-0">Talk to an advisor</h2><p className="mt-3 text-[16px] leading-relaxed text-muted">Tell us what you are working on. We will reply with how we would approach it, the team and an indicative budget.</p>
            <a href={waLink('Hello WeSkill, I would like to discuss an advisory assignment.')} target="_blank" rel="noopener noreferrer" className="btn-glass mt-2"><MessageCircle size={18} aria-hidden="true" />WhatsApp us</a></div>
          <div className="card p-5 sm:p-7"><EnquiryForm type="advisory" fields={['organisation', 'jobTitle', 'country', 'topic', 'message']} submitLabel="Send request" summary="I would like to discuss an advisory assignment." /></div>
        </div>
      </section>
    </>
  )
}

export function About() {
  return (
    <>
      <Seo title="About WeSkill" path="/about" description="WeSkill Training Institute delivers practical professional development courses, in-house programmes and advisory across Africa and the Middle East." jsonLd={orgLd()} />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]} eyebrow={SITE.tagline} title="Skills that change how people work on Monday morning" intro="Research, training and consultancy for development organisations, government institutions and private corporations." />
      <section>
        <div className="wrap grid gap-10 py-12 lg:grid-cols-2">
          <div className="flex flex-col gap-4 text-[16px] leading-[1.75]">
            <p className="m-0 text-lg font-semibold text-fg">WeSkill Training Institute is a Nairobi-based provider of research, training and consultancy services for development organisations, government institutions and private corporations.</p>
            <p className="m-0 text-muted">We run short professional courses of 5 and 10 days across {SITE.stats.categories} categories and {SITE.stats.topics} focused topics: classroom sessions in {SITE.stats.cities} cities across Africa and the Middle East, live online courses, and in-house programmes built around a single organisation. Every course is led by a practitioner trainer and built around exercises participants can use straight away.</p>
            <p className="m-0 text-muted">Our mission is {SITE.mission.charAt(0).toLowerCase() + SITE.mission.slice(1)} Our approach is simple: <strong className="text-fg">Assess, Engage, Empower.</strong></p>
            {SITE.cpd.provider && (
            <div className="card flex items-center gap-4 !rounded-2xl p-4">
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent"><ShieldCheck size={24} aria-hidden="true" /></span>
              <span className="text-[15px]"><strong className="block text-fg">CPD accredited</strong><span className="text-muted">Member of {SITE.cpd.body}, provider no. {SITE.cpd.provider}.</span></span>
            </div>
            )}
          </div>
          <img src="/images/hero/hall.jpg" alt="Participants in a WeSkill lecture hall" className="w-full rounded-3xl object-cover" loading="lazy" width="1200" height="675" />
        </div>
      </section>
      <section>
        <div className="wrap grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => <div key={w.title} className="card p-5"><Presentation size={24} className="text-brand" aria-hidden="true" /><h2 className="m-0 mt-3 text-[17px] font-extrabold">{w.title}</h2><p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-muted">{w.text}</p></div>)}
        </div>
      </section>
      <section className="wrap pb-12">
        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex gap-4"><span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand"><MapPin size={22} aria-hidden="true" /></span>
            <div><div className="font-extrabold">Visit our office</div><div className="text-muted">{SITE.address}</div><div className="text-sm text-faint">{SITE.postal}</div></div></div>
          <div className="flex flex-wrap gap-2"><a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-glass">Open in Google Maps</a><Link to="/contact" className="btn-primary">Contact us</Link></div>
        </div>
      </section>
    </>
  )
}

export function Contact() {
  return (
    <>
      <Seo title="Contact Us" path="/contact" description={`Call or WhatsApp ${SITE.phone}, email ${SITE.email}, or send us a message. We reply within one working day.`} jsonLd={orgLd()} />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]} title="Contact us" intro="Questions about a course, dates, fees or a team programme? We reply within one working day." />
      <section>
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-8 py-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex min-w-0 flex-col gap-3">
            {[[MessageCircle, 'WhatsApp', SITE.phone, waLink()], [Phone, 'Call', SITE.phone, SITE.phoneHref], [Mail, 'Email', SITE.email, `mailto:${SITE.email}`], [MapPin, 'Office', SITE.address, SITE.mapUrl], [Mail, 'Postal address', SITE.postal], [Clock, 'Office hours', SITE.hours]].filter(([, , v]) => v).map(([I, k, v, href]) => (
              <div key={k} className="card flex gap-4 p-4"><span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand"><I size={20} aria-hidden="true" /></span>
                <div className="min-w-0 break-words [overflow-wrap:anywhere]"><div className="text-[13px] text-muted">{k}</div>{href ? <a href={href} className="font-bold" {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{v}</a> : <div className="font-bold">{v}</div>}</div></div>
            ))}
          </div>
          <div className="card p-5 sm:p-7"><h2 className="m-0 mb-5 text-[22px] font-extrabold">Send us a message</h2><EnquiryForm type="contact" fields={['organisation', 'topic', 'message']} submitLabel="Send message" summary="" /></div>
        </div>
      </section>
    </>
  )
}

export function Faq() {
  const all = [
    ...GENERAL_FAQS,
    { q: 'Where are classroom courses held?', a: 'In conference hotels and professional training venues in each city. Your joining instructions, sent after your seat is confirmed, give the exact venue, daily timings (' + SITE.trainingHours + ') and nearby hotel options.' },
    { q: 'What do I need for a live online course?', a: 'A laptop with a camera, a stable internet connection and Zoom. We send the joining link and materials before day one.' },
    { q: 'Can I get a quote or proforma invoice for approval?', a: 'Yes. Reserve a seat or contact us and we will send a proforma invoice the same day.' },
  ]
  return (
    <>
      <Seo title="Frequently Asked Questions" path="/faq" description="Answers about fees, certificates, payment, venues, live online courses and in-house training." jsonLd={faqLd(all)} />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]} title="Frequently asked questions" />
      <section><div className="wrap py-12"><div className="mx-auto max-w-[900px]"><FaqList faqs={all} /><p className="mt-6 text-muted">Still have a question? <Link to="/contact">Contact us</Link>.</p></div></div></section>
    </>
  )
}

export function Legal({ kind }) {
  const privacy = kind === 'privacy'
  return (
    <>
      <Seo title={privacy ? 'Privacy Policy' : 'Terms and Conditions'} path={privacy ? '/privacy' : '/terms'} description={privacy ? 'How WeSkill Training Institute collects, uses, protects and keeps your personal data, and your rights under the Kenya Data Protection Act, 2019.' : 'Terms for booking WeSkill courses.'} />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: privacy ? 'Privacy' : 'Terms', path: privacy ? '/privacy' : '/terms' }]} title={privacy ? 'Privacy policy' : 'Terms and conditions'} />
      <section>
        <div className="wrap py-12"><div className="mx-auto max-w-[820px] text-[16px] leading-[1.75]">
          <p className="text-sm text-faint">Last updated: December 2026</p>
          {privacy ? <PrivacyPolicy /> : (<>
            <h2 className="text-xl font-extrabold">Bookings</h2><p>A seat is reserved when we confirm it by email. Fees are per participant and are shown in US dollars: USD 600 for live online, USD 1,350 for a classroom course in Nairobi, and the fee shown on each date for classroom courses in other cities (for example Kigali USD 1,800, Zanzibar USD 2,300, Dubai USD 4,000). We send a proforma invoice on reservation; payment is due before the course starts by bank transfer, M-Pesa or card. Organisations can request terms against a purchase order or letter of undertaking.</p>
            <h2 className="text-xl font-extrabold">Changes and cancellations</h2><p>You may send a colleague in your place or move to another date or format at no cost up to 7 days before the start. Cancellations received in writing at least 14 days before the start are refunded less a 10% administration fee. Later cancellations and no-shows are not refunded, but the fee can be used for another course within 12 months.</p>
            <h2 className="text-xl font-extrabold">Course changes</h2><p>We may change a trainer or venue where needed and will tell you in advance. If we cancel a course you can transfer or receive a full refund.</p>
            <h2 className="text-xl font-extrabold">Certificates</h2><p>CPD-accredited certificates of completion are issued to participants who attend at least 80% of the sessions.</p>
            <h2 className="text-xl font-extrabold">Photos</h2><p>Some photos on this website are used under Creative Commons licences. The photographers and licences are listed on our <Link to="/photo-credits">photo credits</Link> page.</p>
            <h2 className="text-xl font-extrabold">Contact</h2><p>{SITE.legalName}, {SITE.address}.{SITE.postal ? ` ${SITE.postal}.` : ''} Email {SITE.email}, phone {SITE.phone}.</p>
          </>)}
        </div></div>
      </section>
    </>
  )
}

export function PhotoCredits() {
  const [rows, setRows] = useState(null)
  useEffect(() => { fetch('/photo-credits.json').then((r) => r.json()).then(setRows).catch(() => setRows([])) }, [])
  return (
    <>
      <Seo title="Photo credits" path="/photo-credits" description="Credits and licences for the photos used on this website." />
      <PageHero crumbs={[{ name: 'Home', path: '/' }, { name: 'Photo credits', path: '/photo-credits' }]} title="Photo credits" intro="Many photos on this site are shared under Creative Commons licences or are in the public domain. Thank you to the photographers below." />
      <section className="wrap pb-16">
        {!rows ? <p className="text-muted">Loading...</p> : !rows.length ? <p className="text-muted">No credits listed yet.</p> : (
          <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
            {rows.map((r, i) => (
              <li key={i} className="rounded-xl border border-line bg-surface p-3 text-[13.5px] leading-relaxed">
                <span className="block font-semibold text-fg">{r.used}</span>
                <span className="text-muted">{r.attribution || `${r.creator || 'Unknown'} · ${r.license}`}</span>
                {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="ml-1 text-brand">source</a>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

const H = ({ children }) => <h2 className="mt-10 text-xl font-extrabold">{children}</h2>
const UL = ({ items }) => <ul className="my-3 flex list-disc flex-col gap-2 pl-6">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>

// Privacy policy written for the Kenya Data Protection Act, 2019. Service providers are the ones this site really uses.
function PrivacyPolicy() {
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
  return (
    <>
      <p>This policy explains what personal data {SITE.legalName} ("WeSkill", "we", "us") collects through this website, why, who we share it with, how we protect it, how long we keep it and the rights you have. It applies to everyone who visits the website or sends us a booking, quote, brochure, advisory or contact request.</p>

      <H>1. Who is responsible for your data</H>
      <p>{SITE.legalName}, {SITE.address}{SITE.postal ? `, ${SITE.postal}` : ''}, is the data controller. For anything about your personal data, email {mail} (subject: "Data protection") or call {SITE.phone}.</p>

      <H>2. What we collect</H>
      <p><strong>Information you give us</strong> when you fill in a form:</p>
      <UL items={[
        'Your name, email address and phone number.',
        'Your organisation, job title and country, if you add them.',
        'The course, date, format, city and number of participants you choose, the fee shown, and who will pay.',
        'Anything you write in the message box.',
      ]} />
      <p><strong>Information collected automatically</strong> when you send a form: your IP address, the page you sent it from, and your browser type. We use these only to prevent spam and abuse and to investigate problems.</p>
      <p><strong>When you just browse</strong>, we do not use advertising cookies and we do not build profiles of visitors. If you accept analytics cookies, Google Analytics records which pages you visit, roughly where you are (country and city) and the device and browser you use, so we can see which courses people look for. We also count visits with Cloudflare Web Analytics, which sets no cookies, stores nothing in your browser, does not follow you to other websites and does not keep your IP address; it gives us only totals such as page views, countries and device types. Our hosting provider keeps short-lived technical logs (such as IP address and pages requested) to run and secure the service.</p>
      <p>Please do not send us sensitive personal data (for example health, religion or ID numbers) through the website.</p>

      <H>3. Why we use it and our legal basis</H>
      <UL items={[
        <>To answer your request, reserve your seat, send a proforma invoice, joining instructions and your certificate: <em>to take steps at your request before a contract and to perform the contract</em>.</>,
        <>To keep financial and training records and verify certificates: <em>to comply with our legal obligations</em>.</>,
        <>To follow up on a request you have not completed, keep the website secure and stop spam: <em>our legitimate interests</em>, which we balance against your rights.</>,
        <>To send course news or offers: <em>only with your consent</em>, which you can withdraw at any time by replying "unsubscribe" or emailing us.</>,
      ]} />
      <p>We do not sell or rent your data, and we do not make decisions about you by automated means alone.</p>

      <H>4. Who we share it with</H>
      <p>Only WeSkill staff who handle bookings can see your request. We also use these service providers, who process data only on our instructions:</p>
      <UL items={[
        <><strong>HostAfrica</strong> hosts the website, the secure database where requests are stored, and the email service that sends your confirmation and our staff notifications.</>,
        <><strong>Google (Google Analytics)</strong> counts visits to the website, only if you accept analytics cookies (see section 9).</>,
        <><strong>Cloudflare (Web Analytics)</strong> counts page views without cookies, so we know how many people use the site.</>,
        <>Our <strong>email provider</strong>, and our bank, M-Pesa or card payment provider when you pay an invoice.</>,
        <>The <strong>trainer and venue</strong> for your course, who receive only your name and organisation for attendance.</>,
      ]} />
      <p><strong>Certificate checks.</strong> So that employers and others can confirm a certificate is genuine, anyone who scans the QR code on a WeSkill certificate, or enters its number together with a name on it, can see the holder's name, the course, venue, dates, certificate number and whether the certificate is valid. The register cannot be browsed or searched by the public.</p>
      <p>If you choose to contact us on WhatsApp or open a map link, your use of those services is covered by WhatsApp's or Google's own privacy policies. We may disclose data where the law requires it, for example to a regulator or court.</p>

      <H>5. Transfers outside Kenya</H>
      <p>Some of our service providers store data on servers outside Kenya: our hosting provider may use data centres in other African countries; Google Analytics data is processed by Google, and Cloudflare Web Analytics data by Cloudflare, including in the United States. We use providers that protect data with encryption and contractual safeguards, as required by sections 48 to 50 of the Data Protection Act, 2019.</p>

      <H>6. How we protect your data</H>
      <UL items={[
        'The whole website runs over encrypted HTTPS connections, and browsers are told always to use HTTPS.',
        'Requests are stored in an access-controlled database. The staff page is protected by a password, is not linked from the website and is hidden from search engines.',
        'Forms check and limit what is sent, block automated spam and limit repeated submissions.',
        'Security headers stop other websites from loading our pages in a frame or running untrusted code on them.',
        'We collect only what we need, and our providers encrypt stored data.',
      ]} />
      <p>No system is completely secure. If a breach affecting your data happens, we will notify the Office of the Data Protection Commissioner within 72 hours and tell you without delay where the law requires it.</p>

      <H>7. How long we keep it</H>
      <UL items={[
        'Bookings that went ahead (paid or attended): 7 years, for accounting, tax and certificate verification.',
        'Requests that did not lead to a booking: 2 years, then they are deleted automatically.',
        'Certificate records (name, course, venue, dates and certificate number): for as long as the certificate may need to be checked.',
        'Spam and abusive submissions: deleted when found.',
      ]} />

      <H>8. Your rights</H>
      <p>Under the Kenya Data Protection Act, 2019 you have the right to:</p>
      <UL items={[
        'be told how your data is used (this policy);',
        'get a copy of the data we hold about you;',
        'have wrong or incomplete data corrected;',
        'have your data deleted when we no longer need it;',
        'object to, or ask us to restrict, how we use it;',
        'receive your data in a common electronic format (data portability);',
        'withdraw your consent to marketing at any time.',
      ]} />
      <p>Email {mail} to use any of these rights. We may ask you to confirm your identity, and we will reply within 30 days. If you are not satisfied with our answer, you can complain to the Office of the Data Protection Commissioner (ODPC), Kenya: <a href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer">www.odpc.go.ke</a>.</p>

      <H>9. Cookies and local storage</H>
      <p>We do not use advertising cookies. Our visit counter (Cloudflare Web Analytics) uses no cookies and no browser storage. With your consent, we use Google Analytics cookies (<code>_ga</code> and <code>_ga_*</code>, kept for up to 2 years) to count visits and see which pages are used. They are set only after you press Accept on the cookie banner; if you press Decline, none are set. Your choice is saved in your browser's local storage as <code>ws-consent</code>; clear it to see the banner again and change your mind. You can also opt out with Google's browser add-on at tools.google.com/dlpage/gaoptout. The website also saves one setting in your browser's local storage, <code>tc-theme</code>, to remember whether you chose light or dark mode. You can clear it at any time in your browser settings. Staff signing in to the enquiries and certificates pages store their session in the browser only.</p>

      <H>10. Children</H>
      <p>Our courses are for working professionals and the website is not aimed at children. We do not knowingly collect data from anyone under 18.</p>

      <H>11. Changes to this policy</H>
      <p>We will update this page if the way we handle data changes, and show the new date at the top. Important changes will be highlighted on the website.</p>
    </>
  )
}

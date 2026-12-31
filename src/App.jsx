import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Header, Footer, WhatsAppFab, ConsentBanner } from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Courses from './pages/Courses.jsx'
import Course from './pages/Course.jsx'
import Book from './pages/Book.jsx'
import { Category, City, Destinations, Calendar } from './pages/Listings.jsx'
import { ForTeams, Advisory, About, Contact, Faq, Legal, PhotoCredits } from './pages/Info.jsx'
import Admin from './pages/Admin.jsx'
import Cyber from './pages/Cyber.jsx'
import Topic from './pages/Topic.jsx'
import { TOPICS } from './data/topics.js'
import NotFound from './pages/NotFound.jsx'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) { document.getElementById(hash.slice(1))?.scrollIntoView(); return }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  // Staff page: white like /certificates, without the public menu and footer
  if (pathname.startsWith('/admin')) {
    return (
      <div className="staff">
        <ScrollToTop />
        <main id="main"><Routes><Route path="/admin" element={<Admin />} /><Route path="*" element={<NotFound />} /></Routes></main>
      </div>
    )
  }
  return (
    <>
      <ScrollToTop />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/cyber-security-courses" element={<Cyber />} />
          {TOPICS.map((t) => <Route key={t.slug} path={`/${t.slug}`} element={<Topic t={t} />} />)}
          <Route path="/courses/:slug" element={<Course />} />
          <Route path="/book/:slug" element={<Book />} />
          <Route path="/categories/:slug" element={<Category />} />
          <Route path="/cities/:slug" element={<City />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/for-teams" element={<ForTeams />} />
          <Route path="/advisory" element={<Advisory />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/photo-credits" element={<PhotoCredits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFab />
      <ConsentBanner />
    </>
  )
}

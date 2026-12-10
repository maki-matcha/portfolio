import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { BrowserRouter, Route, Routes, useLocation, useOutlet } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { AppToaster } from './components/toaster'
import Home from './pages/Home'
import { Mascot } from './mascot/Mascot'

const Work = lazy(() => import('./pages/Work'))
const CaseStudyPage = lazy(() => import('./pages/CaseStudy'))
const Demos = lazy(() => import('./pages/Demos'))
const Services = lazy(() => import('./pages/Services'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
// Every demo is its own code-split chunk.
const ShopDemo = lazy(() => import('./demos/shop/ShopDemo'))
const BookingDemo = lazy(() => import('./demos/booking/BookingDemo'))
const CoffeeDemo = lazy(() => import('./demos/coffee/CoffeeDemo'))
const RestaurantDemo = lazy(() => import('./demos/restaurant/RestaurantDemo'))
const PcDemo = lazy(() => import('./demos/pc/PcDemo'))
const ClinicDemo = lazy(() => import('./demos/clinic/ClinicDemo'))
// dev-only preview of every Maki animation
const MascotDev = import.meta.env.DEV ? lazy(() => import('./mascot/MascotDev')) : null

/** Keeps the old page on screen while it fades out. */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

function Page({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -6 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>{children}</Suspense>
    </motion.div>
  )
}

/** Page transitions (~250ms) on route change; header/footer stay put. */
function AnimatedOutlet() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Page key={pathname}>
        <FrozenOutlet />
      </Page>
    </AnimatePresence>
  )
}

function SiteLayout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-blue-500 focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <AnimatedOutlet />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/demos" element={<Demos />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {MascotDev && (
          <Route
            path="/dev/mascot"
            element={
              <Suspense fallback={null}>
                <MascotDev />
              </Suspense>
            }
          />
        )}
        {/* Demos are standalone mini-sites: their own shell, no portfolio header. */}
        <Route element={<AnimatedOutlet />}>
          <Route path="/demos/shop" element={<ShopDemo />} />
          <Route path="/demos/booking" element={<BookingDemo />} />
          <Route path="/demos/coffee" element={<CoffeeDemo />} />
          <Route path="/demos/restaurant" element={<RestaurantDemo />} />
          <Route path="/demos/pc-parts" element={<PcDemo />} />
          <Route path="/demos/radiology" element={<ClinicDemo />} />
        </Route>
      </Routes>
      <AppToaster />
      <Mascot />
    </BrowserRouter>
  )
}

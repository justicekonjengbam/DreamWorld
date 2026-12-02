import { useState, useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useAudio } from './context/AudioContext'
import { playButtonClickSound } from './hooks/useButtonSound'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AudioPlayer from './components/AudioPlayer'
import WelcomeOverlay from './components/WelcomeOverlay'
import ParticlesBackground from './components/Particles'
import Home from './pages/Home'
import About from './pages/About'
import Characters from './pages/Characters'
import CharacterDetail from './pages/CharacterDetail'
import Roles from './pages/Roles'
import RoleDetail from './pages/RoleDetail'
import Creator from './pages/Creator'
import Quests from './pages/Quests'
import Events from './pages/Events'
import Join from './pages/Join'
import Funders from './pages/Funders'
import ScrollToTop from './components/ScrollToTop'
import { ContentProvider } from './context/ContentContext'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import SpecialThanks from './pages/SpecialThanks'
import PortalLayout from './portal/PortalLayout'
import PortalLogin from './portal/PortalLogin'
import PortalDashboard from './portal/PortalDashboard'
import Settings from './pages/Settings'
import Songs from './pages/Songs'
import './App.css'

function App() {
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const isPortal = location.pathname.startsWith('/portal')
  const isSongsPage = location.pathname === '/songs'

  const [hasEntered, setHasEntered] = useState(() => {
    return sessionStorage.getItem('dreamworld_entered') === 'true'
  })
  const [shouldStartAudio, setShouldStartAudio] = useState(() => {
    return sessionStorage.getItem('dreamworld_entered') === 'true' || window.location.pathname.startsWith('/portal')
  })
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isAppInstalled, setIsAppInstalled] = useState(false)
  const { isSoundMuted, buttonVolume } = useAudio()

  useEffect(() => {
    if (isPortal && !shouldStartAudio) {
      setShouldStartAudio(true)
    }
  }, [isPortal, shouldStartAudio])

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const handleAppInstalled = () => {
      setInstallPrompt(null)
      setIsAppInstalled(true)
    }

    setIsAppInstalled(
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    )
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallApp = async () => {
    if (!installPrompt) return null

    const promptEvent = installPrompt
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    setInstallPrompt(null)
    return choice
  }

  const handleEnterDreamWorld = () => {
    sessionStorage.setItem('dreamworld_entered', 'true')
    setHasEntered(true)
    setShouldStartAudio(true)
    window.dispatchEvent(new Event('dw-start-ambient'))
  }

  // Global click sound for all clickable elements
  useEffect(() => {
    const handleClick = (e) => {
      if (isSongsPage || e._soundPlayed) return
      const isClickable = e.target.closest('button, a, input[type="button"], input[type="submit"], select, .clickable, .card, .nav-link, .interactive')
      if (isClickable) {
        if (!isSoundMuted && buttonVolume > 0) {
          e._soundPlayed = true
          playButtonClickSound(buttonVolume)
        }
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [isSoundMuted, buttonVolume, isSongsPage])

  return (
    <ContentProvider>
      <div className="app">
        <ScrollToTop />
        {!isPortal && !hasEntered && <WelcomeOverlay onEnter={handleEnterDreamWorld} />}

        <ParticlesBackground />

        <div className={`main-app-content ${!isPortal && hasEntered ? 'fade-in' : ''} ${isPortal ? 'portal-visible' : ''}`}>
          {!isPortal && <Navbar />}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/characters" element={<Characters />} />
              <Route path="/characters/:id" element={<CharacterDetail />} />
              <Route path="/roles" element={<Roles />} />
              <Route path="/roles/:id" element={<RoleDetail />} />
              <Route path="/creator" element={<Creator />} />
              <Route path="/quests" element={<Quests />} />
              <Route path="/events" element={<Events />} />
              <Route path="/join" element={<Join />} />
              <Route path="/funders" element={<Funders />} />
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              {/* Sandbox PWA Portal Routes */}
              <Route path="/portal" element={<PortalLayout />}>
                <Route index element={<PortalLogin />} />
                <Route path="dashboard" element={<PortalDashboard />} />
              </Route>

              <Route path="/thanks" element={<SpecialThanks />} />
              <Route
                path="/settings"
                element={
                  <Settings
                    canInstall={Boolean(installPrompt)}
                    isAppInstalled={isAppInstalled}
                    onInstall={handleInstallApp}
                  />
                }
              />
              <Route path="/songs" element={<Songs />} />

              {/* 404 Route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {!isPortal && !isHomePage && <Footer />}
        </div>

        <AudioPlayer shouldStart={shouldStartAudio} isSongsPage={isSongsPage} />
      </div>
    </ContentProvider>
  )
}

export default App

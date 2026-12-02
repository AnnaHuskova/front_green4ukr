import { useEffect, useState } from 'react'

import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Lectures from './pages/Lectures'
import Admin from './pages/Admin'
import { useAuth } from './contexts/AuthContext'

function App() {
  const { isAdmin } = useAuth()

  const [showLectures, setShowLectures] = useState(() => window.location.hash === '#lectures')
  const [adminOpen, setAdminOpen] = useState(false)
  const [signInRequest, setSignInRequest] = useState(0)

  useEffect(() => {
    if (!isAdmin) {
      setAdminOpen(false)
    }
  }, [isAdmin])

  useEffect(() => {
    function updatePage() {
      setShowLectures(window.location.hash === '#lectures')
      if (window.location.hash !== '#lectures') setSignInRequest(0)
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  if (adminOpen && isAdmin) {
    return (
      <Admin onExit={() => setAdminOpen(false)} />
    )
  }

  return (
    <Layout
      showLectures={showLectures}
      onOpenAdmin={() => setAdminOpen(true)}
      onSignIn={() => {
        window.location.hash = 'lectures'
        setSignInRequest(prev => prev + 1)
      }}
    >
      {showLectures ? (
        <Lectures signInRequest={signInRequest} />
      ) : (
        <Home />
      )}
    </Layout>
  )
}

export default App

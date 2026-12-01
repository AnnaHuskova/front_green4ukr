import { useEffect, useState } from 'react'

import Layout from './components/layout/Layout'
import Lectures from './pages/Lectures'
import Admin from './pages/Admin'
import { useAuth } from './contexts/AuthContext'

function App() {
  const { isAdmin } = useAuth()

  const [adminOpen, setAdminOpen] = useState(false)
  const [signInRequest, setSignInRequest] = useState(0)

  useEffect(() => {
    if (!isAdmin) {
      setAdminOpen(false)
    }
  }, [isAdmin])

  if (adminOpen && isAdmin) {
    return (
      <Admin onExit={() => setAdminOpen(false)} />
    )
  }

  return (
    <Layout
      onOpenAdmin={() => setAdminOpen(true)}
      onSignIn={() => setSignInRequest(prev => prev + 1)}
    >
      <Lectures signInRequest={signInRequest} />
    </Layout>
  )
}

export default App
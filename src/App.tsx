import { useState } from 'react'

import Layout from './components/layout/Layout'
import Lectures from './pages/Lectures'
import Admin from './pages/Admin'

import { useAuth } from './contexts/AuthContext'

function App() {
  const { isAdmin } = useAuth()

  const [adminOpen, setAdminOpen] = useState(false)

  function handleOpenAdmin() {
    setAdminOpen(true)
  }

  function handleCloseAdmin() {
    setAdminOpen(false)
  }

  if (adminOpen && isAdmin) {
    return (
      <Admin onExit={handleCloseAdmin} />
    )
  }

  return (
    <Layout onOpenAdmin={handleOpenAdmin}>
      <Lectures />
    </Layout>
  )
}

export default App
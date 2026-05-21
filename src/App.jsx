import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import FeedbackForm from './components/FeedbackForm'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import { MessageSquare } from 'lucide-react'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdminLogin, setShowAdminLogin] = useState(false)

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) setShowAdminLogin(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="app-container">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header>
        <div className="logo">
          <MessageSquare size={28} color="#818cf8" />
          <span>FeedbackBox</span>
        </div>
        {!session && (
          <button 
            className="btn btn-ghost" 
            onClick={() => setShowAdminLogin(!showAdminLogin)}
          >
            {showAdminLogin ? 'Back to Form' : 'Admin Login'}
          </button>
        )}
      </header>

      <main style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        {session ? (
          <AdminDashboard session={session} />
        ) : showAdminLogin ? (
          <AdminLogin />
        ) : (
          <FeedbackForm />
        )}
      </main>
    </div>
  )
}

export default App

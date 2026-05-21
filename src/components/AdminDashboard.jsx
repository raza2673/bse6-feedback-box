import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import FeedbackItem from './FeedbackItem'
import { LogOut, Filter, Inbox } from 'lucide-react'

export default function AdminDashboard({ session }) {
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filters
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all') // all, pending, reviewed

  useEffect(() => {
    fetchFeedbacks()

    // Set up real-time subscription
    const channel = supabase.channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feedback' },
        (payload) => {
          console.log('Realtime update received:', payload)
          // Handle insert
          if (payload.eventType === 'INSERT') {
            setFeedbacks(prev => [payload.new, ...prev])
          }
          // Handle delete
          else if (payload.eventType === 'DELETE') {
            setFeedbacks(prev => prev.filter(item => item.id !== payload.old.id))
          }
          // Handle update
          else if (payload.eventType === 'UPDATE') {
            setFeedbacks(prev => prev.map(item => 
              item.id === payload.new.id ? payload.new : item
            ))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchFeedbacks = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching feedbacks:', error)
    } else {
      setFeedbacks(data || [])
    }
    setLoading(false)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  const handleUpdate = (id, isReviewed) => {
    setFeedbacks(prev => prev.map(item => 
      item.id === id ? { ...item, is_reviewed: isReviewed } : item
    ))
  }

  const handleDelete = (id) => {
    setFeedbacks(prev => prev.filter(item => item.id !== id))
  }

  // Apply filters
  const filteredFeedbacks = feedbacks.filter(item => {
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter
    const matchStatus = statusFilter === 'all' 
      || (statusFilter === 'reviewed' && item.is_reviewed)
      || (statusFilter === 'pending' && !item.is_reviewed)
    
    return matchCategory && matchStatus
  })

  return (
    <div className="admin-dashboard" style={{ width: '100%' }}>
      <div className="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p style={{ marginBottom: 0 }}>Logged in as {session.user.email}</p>
        </div>
        <button className="btn btn-ghost" onClick={handleSignOut}>
          <LogOut size={18} />
          Sign Out
        </button>
      </div>

      <div className="glass-panel">
        <div className="filters">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} color="var(--text-muted)" />
            <span style={{ color: 'var(--text-muted)' }}>Filters:</span>
          </div>
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="general">General Feedback</option>
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
            <option value="complaint">Complaint</option>
            <option value="praise">Praise</option>
          </select>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="empty-state">
            <Inbox size={48} />
            <h3>No feedback found</h3>
            <p>Try adjusting your filters or wait for new submissions.</p>
          </div>
        ) : (
          <div className="feedback-grid">
            {filteredFeedbacks.map(item => (
              <FeedbackItem 
                key={item.id} 
                item={item} 
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

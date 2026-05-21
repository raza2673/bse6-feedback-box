import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { Send, CheckCircle, AlertCircle } from 'lucide-react'

export default function FeedbackForm() {
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('general')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null) // { type: 'success' | 'error', text: string }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please enter a message.' })
      return
    }

    setLoading(true)
    setStatus(null)

    const { error } = await supabase
      .from('feedback')
      .insert([
        { message, category }
      ])

    setLoading(false)

    if (error) {
      console.error('Error submitting feedback:', error)
      setStatus({ type: 'error', text: 'Failed to submit feedback. Please try again.' })
    } else {
      setStatus({ type: 'success', text: 'Thank you! Your feedback has been submitted anonymously.' })
      setMessage('')
      setCategory('general')
      // Clear success message after 5 seconds
      setTimeout(() => setStatus(null), 5000)
    }
  }

  return (
    <div className="glass-panel">
      <h2>Anonymous Feedback Box</h2>
      <p>Your honest thoughts help us improve. We do not track who submits this form.</p>

      {status && (
        <div className={`alert alert-${status.type}`}>
          {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select 
            id="category"
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            disabled={loading}
          >
            <option value="general">General Feedback</option>
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
            <option value="complaint">Complaint</option>
            <option value="praise">Praise</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="message">Your Message</label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us what you think..."
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Submitting...' : (
            <>
              <Send size={18} />
              Submit Anonymously
            </>
          )}
        </button>
      </form>
    </div>
  )
}

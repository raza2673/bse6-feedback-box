import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { Trash2, CheckCircle, Clock } from 'lucide-react'

export default function FeedbackItem({ item, onUpdate, onDelete }) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const toggleReviewed = async () => {
    setIsUpdating(true)
    const { error } = await supabase
      .from('feedback')
      .update({ is_reviewed: !item.is_reviewed })
      .eq('id', item.id)

    setIsUpdating(false)
    if (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status')
    } else {
      onUpdate(item.id, !item.is_reviewed)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return

    setIsDeleting(true)
    const { error } = await supabase
      .from('feedback')
      .delete()
      .eq('id', item.id)

    setIsDeleting(false)
    if (error) {
      console.error('Error deleting feedback:', error)
      alert('Failed to delete feedback')
    } else {
      onDelete(item.id)
    }
  }

  const dateStr = new Date(item.created_at).toLocaleString()

  return (
    <div className={`feedback-card ${item.is_reviewed ? 'reviewed' : ''}`}>
      <div className="card-header">
        <span className="category-badge">{item.category}</span>
        <span className="date">{dateStr}</span>
      </div>
      
      <div className="message">
        {item.message}
      </div>

      <div className="card-actions">
        <label className="status-toggle">
          <input 
            type="checkbox" 
            checked={item.is_reviewed} 
            onChange={toggleReviewed}
            disabled={isUpdating}
          />
          <span className={`status-badge ${item.is_reviewed ? 'reviewed' : ''}`}>
            {item.is_reviewed ? <CheckCircle size={14} /> : <Clock size={14} />}
            {item.is_reviewed ? 'Reviewed' : 'Pending'}
          </span>
        </label>

        <button 
          className="btn btn-danger" 
          onClick={handleDelete}
          disabled={isDeleting}
          style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
          title="Delete Feedback"
        >
          {isDeleting ? '...' : <Trash2 size={16} />}
        </button>
      </div>
    </div>
  )
}

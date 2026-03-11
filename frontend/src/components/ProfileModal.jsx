import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function ProfileModal({ open, onClose }) {
  const { user, updateUserPhoto } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(null)
  const inputRef = useRef()

  if (!open) return null

  const handleFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Preview local
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)

    // Upload
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('photo', file)
      const { data } = await api.post('/upload/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      updateUserPhoto(data.photo)
      toast.success('Photo mise à jour ✓')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur upload')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    try {
      await api.delete('/upload/photo')
      updateUserPhoto(null)
      setPreview(null)
      toast.success('Photo supprimée')
    } catch (err) {
      toast.error('Erreur suppression')
    }
  }

  const photoSrc = preview || (user?.photo ? `http://localhost:5000${user.photo}` : null)
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase()

  const roleColor = {
    admin: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    professeur: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20' },
    etudiant: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  }[user?.role] || {}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-3xl border border-white/[0.08] p-7 shadow-2xl"
        style={{ background: '#0d0f14', animation: 'modalIn .3s ease' }}>

        {/* Close */}
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all">
          ✕
        </button>

        <h3 className="text-xl font-black text-white mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>
          Mon profil
        </h3>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/10">
              {photoSrc ? (
                <img src={photoSrc} alt="profil" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-black"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#10b981)', fontFamily: 'Syne, sans-serif' }}>
                  {initials}
                </div>
              )}
            </div>

            {/* Overlay upload */}
            <button
              onClick={() => inputRef.current.click()}
              className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              {uploading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-6 h-6">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" strokeLinecap="round" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
            </button>

            <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </div>

          <p className="text-gray-600 text-xs mt-3">Cliquer sur la photo pour changer</p>
        </div>

        {/* Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-600">Nom complet</p>
              <p className="text-white text-sm font-medium">{user?.prenom} {user?.nom}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" strokeLinecap="round" />
                <path d="M22 6l-10 7L2 6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-600">Email</p>
              <p className="text-white text-sm font-medium">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-600">Rôle</p>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${roleColor.bg} ${roleColor.text} ${roleColor.border}`}>
                {user?.role}
              </span>
            </div>
          </div>

          {user?.filiere && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-500">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-600">Filière</p>
                <p className="text-white text-sm font-medium">{user?.filiere}</p>
              </div>
            </div>
          )}
        </div>

        {/* Delete photo button */}
        {(user?.photo || preview) && (
          <button onClick={handleDelete}
            className="w-full mt-4 py-2.5 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 text-sm font-medium transition-all flex items-center justify-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M4 7h16" strokeLinecap="round" />
            </svg>
            Supprimer la photo
          </button>
        )}

        <style>{`
          @keyframes modalIn {
            from { opacity:0; transform:scale(.96) translateY(8px); }
            to   { opacity:1; transform:scale(1) translateY(0); }
          }
        `}</style>
      </div>
    </div>
  )
}

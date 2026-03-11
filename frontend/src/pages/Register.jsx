import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

const ROLES = [
  { value: 'etudiant', label: 'Étudiant', icon: '🎓', desc: 'Suivre mes absences' },
  { value: 'professeur', label: 'Professeur', icon: '📚', desc: 'Gérer mes cours' },
]

export default function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', password: '', confirm: '',
    role: 'etudiant', filiere: '', numero_etudiant: ''
  })

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (form.password !== form.confirm) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/register', {
        nom: form.nom, prenom: form.prenom, email: form.email,
        password: form.password, role: form.role,
        filiere: form.filiere, numero_etudiant: form.numero_etudiant
      })
      toast.success('Compte créé avec succès !')
      navigate('/login')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050508] flex overflow-hidden relative">

      {/* ── LEFT PANEL – decorative ───────────────────── */}
      <div className="hidden lg:flex w-[45%] relative flex-col justify-between p-14 overflow-hidden">
        {/* animated grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.07) 1px,transparent 1px)`,
          backgroundSize: '48px 48px'
        }} />
        {/* glow orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-5%] right-[-5%] w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)' }} />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#10b981)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-5 h-5">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              AbsenceTrack
            </span>
          </div>

          {/* Big headline */}
          <h2 className="text-5xl font-black leading-[1.1] text-white mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>
            Rejoignez<br />
            <span style={{
              background: 'linear-gradient(90deg,#6366f1,#10b981)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>l'académie</span><br />
            digitale.
          </h2>
          <p className="text-gray-500 text-lg leading-relaxed max-w-sm">
            Gérez vos absences en temps réel, suivez vos modules et restez synchronisé avec votre établissement.
          </p>
        </div>

        {/* Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[
            { val: '2.4k', lab: 'Étudiants' },
            { val: '98%', lab: 'Satisfaction' },
            { val: '∞', lab: 'Modules' },
          ].map(s => (
            <div key={s.lab} className="rounded-2xl p-4 border border-white/[0.06]"
              style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{s.val}</div>
              <div className="text-gray-600 text-xs">{s.lab}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL – form ────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-14 relative">
        {/* subtle right glow */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-96 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)' }} />

        <div className="w-full max-w-md relative z-10">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2].map(n => (
              <div key={n} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                  step >= n
                    ? 'text-white'
                    : 'bg-white/5 text-gray-600'
                }`}
                  style={step >= n ? { background: 'linear-gradient(135deg,#6366f1,#10b981)' } : {}}>
                  {step > n ? '✓' : n}
                </div>
                <span className={`text-xs ${step >= n ? 'text-gray-300' : 'text-gray-600'}`}>
                  {n === 1 ? 'Identité' : 'Compte'}
                </span>
                {n < 2 && <div className={`w-12 h-px mx-1 transition-all duration-500 ${step > n ? 'bg-indigo-500' : 'bg-white/10'}`} />}
              </div>
            ))}
          </div>

          <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
            {step === 1 ? 'Qui êtes-vous ?' : 'Vos accès'}
          </h1>
          <p className="text-gray-600 text-sm mb-8">
            {step === 1 ? 'Dites-nous en plus sur vous' : 'Créez votre compte sécurisé'}
          </p>

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5" style={{ animation: 'slideUp .4s ease' }}>
              {/* Role selector */}
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-widest mb-3 block">Votre rôle</label>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map(r => (
                    <button
                      key={r.value}
                      onClick={() => up('role', r.value)}
                      className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                        form.role === r.value
                          ? 'border-indigo-500/50 bg-indigo-500/10'
                          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <div className="text-2xl mb-2">{r.icon}</div>
                      <div className="text-white text-sm font-semibold" style={{ fontFamily: 'Syne, sans-serif' }}>{r.label}</div>
                      <div className="text-gray-600 text-xs mt-0.5">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1.5 block">Nom</label>
                  <input
                    className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                    placeholder="Doe"
                    value={form.nom}
                    onChange={e => up('nom', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1.5 block">Prénom</label>
                  <input
                    className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                    placeholder="John"
                    value={form.prenom}
                    onChange={e => up('prenom', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Filière</label>
                <input
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                  placeholder="Génie Informatique"
                  value={form.filiere}
                  onChange={e => up('filiere', e.target.value)}
                />
              </div>

              {form.role === 'etudiant' && (
                <div>
                  <label className="text-xs text-gray-500 mb-1.5 block">N° Étudiant</label>
                  <input
                    className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                    placeholder="STU-2024-001"
                    value={form.numero_etudiant}
                    onChange={e => up('numero_etudiant', e.target.value)}
                  />
                </div>
              )}

              <button
                onClick={() => setStep(2)}
                disabled={!form.nom || !form.prenom}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{
                  fontFamily: 'Syne, sans-serif',
                  background: 'linear-gradient(135deg,#6366f1,#10b981)',
                  boxShadow: '0 0 30px rgba(99,102,241,0.25)'
                }}
              >
                Continuer →
              </button>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4" style={{ animation: 'slideUp .4s ease' }}>
              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Email</label>
                <input
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                  type="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={e => up('email', e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Mot de passe</label>
                <input
                  className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 transition-colors placeholder-gray-700"
                  type="password"
                  placeholder="Minimum 6 caractères"
                  value={form.password}
                  onChange={e => up('password', e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1.5 block">Confirmer</label>
                <input
                  className={`w-full bg-white/[0.04] border text-white rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors placeholder-gray-700 ${
                    form.confirm && form.confirm !== form.password
                      ? 'border-red-500/60'
                      : 'border-white/[0.08] focus:border-indigo-500/60'
                  }`}
                  type="password"
                  placeholder="••••••••"
                  value={form.confirm}
                  onChange={e => up('confirm', e.target.value)}
                />
                {form.confirm && form.confirm !== form.password && (
                  <p className="text-red-400 text-xs mt-1.5">Les mots de passe ne correspondent pas</p>
                )}
              </div>

              {/* Password strength */}
              {form.password && (
                <div className="space-y-1.5">
                  <div className="flex gap-1">
                    {[...Array(4)].map((_, i) => {
                      const strength = [form.password.length >= 6, /[A-Z]/.test(form.password), /[0-9]/.test(form.password), /[^a-zA-Z0-9]/.test(form.password)]
                      return (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          strength[i] ? i < 2 ? 'bg-amber-400' : 'bg-emerald-400' : 'bg-white/10'
                        }`} />
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 text-sm font-medium transition-all"
                >
                  ← Retour
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !form.email || !form.password || form.password !== form.confirm}
                  className="flex-2 flex-1 py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-200 disabled:opacity-30 flex items-center justify-center gap-2"
                  style={{
                    fontFamily: 'Syne, sans-serif',
                    background: 'linear-gradient(135deg,#6366f1,#10b981)',
                    boxShadow: '0 0 30px rgba(99,102,241,0.25)'
                  }}
                >
                  {loading ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : 'Créer mon compte'}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-gray-700 text-sm mt-8">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
              Se connecter
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </div>
  )
}

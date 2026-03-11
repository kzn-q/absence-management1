export default function StatCard({ title, value, subtitle, icon, color = 'blue', trend }) {
  const colors = {
    blue: {
      bg: 'bg-sapphire-500/10',
      border: 'border-sapphire-500/20',
      icon: 'text-sapphire-400',
      glow: 'shadow-glow-blue',
    },
    green: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      icon: 'text-emerald-400',
      glow: 'shadow-glow-green',
    },
    red: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      icon: 'text-rose-400',
      glow: 'shadow-glow-red',
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      icon: 'text-amber-400',
      glow: '',
    },
  }

  const c = colors[color]

  return (
    <div className={`card p-6 ${c.glow} transition-all duration-300 hover:scale-[1.02]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-display font-bold text-white mt-1">{value}</p>
          {subtitle && <p className="text-gray-600 text-xs mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3 h-3 ${trend >= 0 ? '' : 'rotate-180'}`}>
                <path d="M7 17L17 7M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {Math.abs(trend)}% ce mois
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${c.bg} border ${c.border} ${c.icon}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

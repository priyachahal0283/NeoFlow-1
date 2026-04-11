import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Hero() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <section id="home" className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className="space-y-8">
          <div className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-teal-500/20 to-cyan-500/20 border border-teal-500/30 text-teal-300 text-sm font-medium animate-fade-in-up opacity-0 fill-mode-forwards">
            Your All-in-One Project Management Solution
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight animate-fade-in-up opacity-0 stagger-1 fill-mode-forwards" style={{ animationDelay: '0.15s' }}>
            Simplify Your Projects in One{' '}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent gradient-text-animate">
              Powerful Platform.
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl animate-fade-in-up opacity-0 stagger-2 fill-mode-forwards" style={{ animationDelay: '0.25s' }}>
            Built for modern teams, our scalable solution adapts to your growth and streamlines task management with intuitive tools and smart integrations.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up opacity-0 stagger-3 fill-mode-forwards" style={{ animationDelay: '0.35s' }}>
            {!isAuthenticated && (
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 min-w-0 px-4 py-3.5 rounded-xl bg-slate-800/80 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
              />
            )}
            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
              className="px-6 py-3.5 rounded-xl font-semibold text-white border-2 border-teal-500 bg-transparent hover:bg-teal-500/10 text-teal-400 hover:text-teal-300 transition-all whitespace-nowrap"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Start Free Trial'}
            </button>
          </div>
        </div>
        <div className="relative flex justify-center lg:justify-end animate-fade-in-up opacity-0 stagger-4 fill-mode-forwards" style={{ animationDelay: '0.45s' }}>
          <div className="relative w-full max-w-lg">
            <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 rounded-2xl blur-3xl animate-glow" />
            <div className="relative rounded-2xl border border-slate-600/50 bg-slate-800/60 backdrop-blur-sm p-4 shadow-2xl transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500 animate-float">
              <div className="rounded-xl bg-slate-900/90 border border-slate-700 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-slate-500 text-sm">Neoflow Dashboard</span>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3">
                  {['Active Tasks (24)', 'Completed (156)', 'In Progress (12)', 'Due This Week (8)'].map((label, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-800/80 border border-slate-700">
                      <p className="text-slate-400 text-xs">{label}</p>
                      <p className="text-white font-semibold mt-1">{[81, 135, 96, 23][i]}</p>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4">
                  <p className="text-slate-500 text-xs mb-2">Recent activity</p>
                  <div className="space-y-2">
                    {[60, 80, 45].map((w, i) => (
                      <div key={i} className="h-2 rounded-full bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-1000"
                          style={{ width: `${w}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

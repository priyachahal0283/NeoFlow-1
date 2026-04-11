import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CTA() {
  const { isAuthenticated } = useAuth();

  return (
    <section id="trial" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl border border-slate-700/50 bg-slate-800/40 overflow-hidden text-center py-20 lg:py-24">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] animate-glow pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 mb-8 animate-float">
            <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to transform how you manage projects?
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10">
            Join thousands of teams who use Neoflow to ship on time—without the chaos.
          </p>
          <Link
            to={isAuthenticated ? "/dashboard" : "/login"}
            className="inline-block px-8 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 shadow-lg shadow-cyan-500/25 transition-all hover:shadow-cyan-500/40"
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = [
    { label: 'Home', href: '#home' },
    { label: 'Product', href: '#product' },
    { label: 'Service', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'About Us', href: '#about' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center text-slate-900 text-sm">N</span>
          Neoflow
        </Link>

        <ul className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-4">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/25"
              >
                Free Trial
              </Link>
            </>
          ) : (
            <>
              <span className="text-slate-400 text-sm">Hi, {user?.name?.split(' ')[0]}</span>
              <button
                onClick={handleLogout}
                className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
              >
                Logout
              </button>
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/25"
              >
                Dashboard
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 text-slate-300"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/5 bg-slate-950/95 backdrop-blur-xl px-4 py-4 animate-fade-in">
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="block py-2 text-slate-300 hover:text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2 border-t border-white/10">
              {!isAuthenticated ? (
                <>
                  <Link to="/login" className="block py-2 text-slate-300">Login</Link>
                  <Link
                    to="/signup"
                    className="mt-2 block text-center py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-indigo-500 to-blue-500"
                  >
                    Free Trial
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="block py-2 text-slate-300">Dashboard</Link>
                  <button
                    onClick={handleLogout}
                    className="mt-2 w-full text-center py-3 rounded-lg font-semibold text-white bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
                  >
                    Logout
                  </button>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

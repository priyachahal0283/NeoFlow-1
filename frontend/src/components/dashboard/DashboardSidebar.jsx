import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { view: 'dashboard', label: 'Home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { view: 'projects', label: 'Projects', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2-2 2H5a2 2 0 00-2 2z' },
  { view: 'calendar', label: 'Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { view: 'team', label: 'Team', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { view: 'help', label: 'Help & Support', icon: 'M8.228 9c.549-1.165 2.03-2.085 3.466-2.085 1.436 0 2.88.92 3.466 2.085.586 1.165 1.03 2.085 1.03 2.085.553-1.165 2.03-2.085 3.466-2.085 1.436 0 2.88.92 3.466 2.085.586 1.165 1.03 2.085 1.03 2.085H21M12 12v9m-3-3h6' },
  { view: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
];

export default function DashboardSidebar({
  currentView,
  onViewChange,
  projects = [],
  selectedProjectId,
  onSelectProject,
  onAddProjectClick,
  onInviteClick,
  userName = 'User',
  userRole = 'Member',
}) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-full w-64 border-r border-white/5 bg-slate-950/60 backdrop-blur-2xl flex flex-col shadow-2xl">
      <Link to="/" className="flex items-center gap-3 px-6 h-20 border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-500 p-[1px] shadow-lg shadow-fuchsia-500/20">
          <div className="w-full h-full bg-slate-900 rounded-[11px] flex items-center justify-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400 font-bold text-lg">N</span>
          </div>
        </div>
        <span className="text-white font-bold text-xl tracking-wide">Neoflow</span>
      </Link>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <li key={item.view}>
                <button
                  type="button"
                  onClick={() => {
                    onViewChange(item.view);
                  }}
                  className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 text-left group overflow-hidden ${isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-transparent border-l-4 border-violet-500 rounded-lg"></div>
                  )}
                  <svg className={`relative z-10 w-5 h-5 shrink-0 transition-colors duration-300 ${isActive ? 'text-violet-400' : 'text-slate-500 group-hover:text-violet-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <span className="relative z-10">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 px-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Projects</p>
            <button
              type="button"
              onClick={onAddProjectClick}
              className="w-6 h-6 rounded flex items-center justify-center text-fuchsia-400 hover:bg-fuchsia-500/20 transition-colors text-lg leading-none font-bold"
              title="Add project"
            >
              +
            </button>
          </div>
          <ul className="space-y-1">
            {projects.length === 0 ? (
              <li>
                <button
                  type="button"
                  onClick={onAddProjectClick}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-fuchsia-400 text-sm text-left"
                >
                  No projects — click + to add
                </button>
              </li>
            ) : (
              projects.map((p) => {
                const isSelected = selectedProjectId === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(p.id);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all group ${isSelected
                        ? 'bg-fuchsia-500/10 text-fuchsia-400'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <span className="truncate flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full transition-colors ${isSelected ? 'bg-fuchsia-400' : 'bg-slate-600 group-hover:bg-slate-400'}`}></span>
                        {p.name}
                      </span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-fuchsia-400/20 flex items-center justify-center shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400"></div>
                        </div>
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
        <div className="mt-6 px-3">
          <button
            type="button"
            onClick={onInviteClick}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-[length:200%_auto] text-white font-semibold text-sm hover:bg-pos-100 transition-all shadow-lg shadow-fuchsia-500/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Invite Members
          </button>
        </div>
      </nav>
      <div className="p-4 border-t border-white/5 space-y-2 bg-slate-900/30">
        <Link
          to="/profile"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 transition-colors text-left group"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-orange-400 p-[1.5px] shrink-0 overflow-hidden shadow-md shadow-violet-500/20">
            <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center text-white font-semibold text-sm overflow-hidden">
              {user?.profilePicture ? (
                <img src={`http://localhost:5001${user.profilePicture}`} alt="" className="w-full h-full object-cover" />
              ) : (
                (userName || 'U').charAt(0)
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white font-medium text-sm truncate group-hover:text-fuchsia-400 transition-colors">{userName}</p>
            <p className="text-slate-500 text-xs truncate">{user?.email || userRole}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all text-left text-sm font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}

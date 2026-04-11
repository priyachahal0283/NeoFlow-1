import { teamMembers } from '../../data/dashboardData';

export default function TeamMemberCards() {
  return (
    <div className="dashboard-card rounded-xl bg-slate-800/60 p-5 border border-slate-700/50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-white">Team Members</h2>
        <button type="button" className="p-1.5 rounded-lg text-slate-500 hover:text-slate-400" aria-label="More">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/50 border border-slate-700/40 hover:border-cyan-500/20 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
              {member.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white font-medium text-sm truncate">{member.name}</p>
              <p className="text-slate-500 text-xs">{member.role}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-cyan-400 font-semibold text-sm">{member.tasksAssigned}</p>
              <p className="text-slate-500 text-xs">tasks</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

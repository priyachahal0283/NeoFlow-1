import { useState, useMemo } from 'react';

const KANBAN_COLUMNS = [
  { key: 'Todo', label: 'To Do' },
  { key: 'In Progress', label: 'In Progress' },
  { key: 'Done', label: 'Done' },
];

const TASK_TABS = [
  { key: 'board', label: 'Board', icon: 'M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2-2 2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { key: 'mytasks', label: 'My Tasks', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
  { key: 'calendar', label: 'Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { key: 'members', label: 'Members', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
];

const priorityBadge = {
  High: 'bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-300 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
  Medium: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
  Low: 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
};

const priorityDot = {
  High: 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]',
  Medium: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]',
  Low: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]',
};

export default function DashboardWorkspace({
  userName = 'User',
  projects = [],
  tasks = [],
  members = [],
  selectedProject,
  onCreateTask,
  onDeleteTask,
  onUpdateTask,
}) {
  const [taskTab, setTaskTab] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All Priority');
  const [memberFilter, setMemberFilter] = useState('All Members');

  const tasksByColumn = useMemo(() => {
    const filtered = tasks.filter((t) => {
      const matchSearch = !searchQuery || t.name.toLowerCase().includes(searchQuery.toLowerCase()) || (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchPriority = priorityFilter === 'All Priority' || t.priority === priorityFilter;
      const matchMember = memberFilter === 'All Members' || t.assignee === memberFilter;
      return matchSearch && matchPriority && matchMember;
    });
    const map = { Todo: [], 'In Progress': [], Done: [] };
    filtered.forEach((t) => {
      const status = t.status === 'Done' ? 'Done' : t.status === 'In Progress' ? 'In Progress' : 'Todo';
      if (map[status]) map[status].push(t);
    });
    return map;
  }, [tasks, searchQuery, priorityFilter, memberFilter]);

  const totalTasks = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'Done').length;
  const projectTaskPercent = totalTasks ? Math.round((doneCount / totalTasks) * 100) : 0;
  const overdueCount = 0;
  const dueTodayCount = 0;
  const activeProjectProgress = totalTasks ? projectTaskPercent : (selectedProject?.progress ?? 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Welcome back, {userName}!</h1>
          <div className="flex items-center gap-2 mt-1 text-slate-400 text-sm">
            <span>Project</span>
            <span>/</span>
            <span className="font-semibold text-fuchsia-400">{selectedProject?.name || 'All'}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCreateTask}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-[length:200%_auto] text-white font-semibold text-sm hover:bg-pos-100 transition-all shadow-lg shadow-fuchsia-500/25 shrink-0 hover:-translate-y-0.5"
        >
          <span className="text-lg leading-none">+</span>
          Create Task
        </button>
      </div>

      {/* Summary cards - all for selected project */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 relative z-10">
        <SummaryCard icon="briefcase" label="Projects" value={projects.length} index={0} />
        <SummaryCard icon="clipboard" label="Tasks" value={tasks.length} sub={selectedProject ? 'in this project' : ''} index={1} />
        <SummaryCard icon="exclamation" label="Overdue" value={overdueCount} index={2} />
        <SummaryCard icon="calendar" label="Due Today" value={dueTodayCount} index={3} />
      </div>

      {/* Active project progress - from tasks done in this project */}
      {selectedProject && (
        <div className="glass-panel rounded-2xl p-5 relative z-10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white font-semibold tracking-wide">{selectedProject.name} Progress</span>
            <div className="px-3 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20">
              <span className="text-fuchsia-400 text-sm font-bold">{activeProjectProgress}%</span>
            </div>
          </div>
          <div className="h-3 rounded-full bg-slate-900 border border-white/5 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-500 bg-[length:200%_auto] animate-shimmer transition-all duration-700 ease-out"
              style={{ width: `${activeProjectProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Task tabs */}
      <div className="border-b border-slate-700">
        <div className="flex gap-1 overflow-x-auto pb-px">
          {TASK_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTaskTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg whitespace-nowrap transition-colors ${taskTab === tab.key
                ? 'bg-slate-800 text-fuchsia-400 border-b-2 border-fuchsia-500'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, descriptions..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 text-sm"
          />
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
        >
          <option>All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
        >
          <option>All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.name}>{m.name}</option>
          ))}
        </select>
      </div>

      {/* Kanban Board */}
      {taskTab === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 w-full">
          {KANBAN_COLUMNS.map((col, idx) => {
            const bgTints = ['bg-blue-950/20 border-blue-500/10', 'bg-fuchsia-950/20 border-fuchsia-500/10', 'bg-emerald-950/20 border-emerald-500/10'];
            return (
              <div
                key={col.key}
                className={`rounded-2xl backdrop-blur-xl border p-4 min-h-[500px] shadow-lg ${bgTints[idx] || bgTints[0]}`}
              >
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="text-sm font-bold text-white tracking-wide uppercase">
                    {col.label}
                  </h3>
                  <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs text-white font-semibold">
                    {(tasksByColumn[col.key] || []).length}
                  </div>
                </div>

                <div className="space-y-3">
                  {(tasksByColumn[col.key] || []).map((task) => (
                    <div
                      key={task.id}
                      className="glass-panel glass-panel-hover p-4 rounded-xl group relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className={`text-white font-medium text-sm ${task.status === 'Done' ? 'line-through text-slate-400' : ''}`}>{task.name}</p>
                          <span className={`inline-block mt-1.5 px-2 py-0.5 rounded text-xs ${priorityBadge[task.priority] || priorityBadge.Medium}`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {col.key === 'Todo' && onUpdateTask && (
                            <button
                              type="button"
                              onClick={() => onUpdateTask(task.id, { status: 'In Progress' })}
                              className="p-2 rounded-md text-slate-400 hover:text-fuchsia-400 hover:bg-fuchsia-500/20 transition-colors"
                              title="Move to In Progress"
                              aria-label="Move to In Progress"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                              </svg>
                            </button>
                          )}
                          {col.key === 'In Progress' && onUpdateTask && (
                            <button
                              type="button"
                              onClick={() => onUpdateTask(task.id, { status: 'Done' })}
                              className="p-2 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                              title="Move to Done"
                              aria-label="Move to Done"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          )}
                          {onDeleteTask && (
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              className="p-2 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Delete task"
                              aria-label="Delete task"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={onCreateTask}
                    className="w-full p-3 rounded-xl border-2 border-dashed border-white/10 text-slate-400 hover:text-fuchsia-400 hover:border-fuchsia-500/30 hover:bg-slate-800/50 font-medium transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span className="text-lg">+</span> Add Task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* My Tasks tab - list only, no complete option */}
      {taskTab === 'mytasks' && (
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
              <p className="text-slate-500">No tasks. Create one with the button above.</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="group flex items-center gap-3 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-fuchsia-500/20 transition-colors"
              >
                <span className={`w-2.5 h-2.5 shrink-0 rounded-full ${priorityDot[task.priority] || priorityDot.Medium}`} title={task.priority} />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-white ${task.status === 'Done' ? 'line-through text-slate-400' : ''}`}>{task.name}</p>
                  {task.description && <p className="text-slate-500 text-sm truncate">{task.description}</p>}
                </div>
                <span className={`text-sm shrink-0 ${task.status === 'Done' ? 'text-emerald-400' : 'text-slate-400'}`}>{task.status}</span>
                <span className={`shrink-0 px-2 py-0.5 rounded text-xs ${priorityBadge[task.priority] || priorityBadge.Medium}`}>{task.priority}</span>
                {onDeleteTask && (
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                    title="Delete task"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {taskTab === 'members' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(() => {
            const projectMembers = selectedProject
              ? members.filter(m => m.teamId === selectedProject.teamId)
              : members;

            if (projectMembers.length === 0) {
              return (
                <div className="col-span-full rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
                  <p className="text-slate-500">No members found for this {selectedProject ? 'project' : 'workspace'}.</p>
                </div>
              );
            }

            return projectMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-fuchsia-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shrink-0">
                  {member.avatar || (member.name || '?').charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-white truncate">{member.name}</h4>
                  <p className="text-slate-400 text-sm truncate">{member.role || 'Team Member'}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Active</span>
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </button>
              </div>
            ));
          })()}
        </div>
      )}

      {taskTab !== 'board' && taskTab !== 'mytasks' && taskTab !== 'members' && (
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
          <p className="text-slate-500">{taskTab} — coming soon.</p>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value, sub, index = 0 }) {
  const icons = {
    briefcase: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
    clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
    check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    exclamation: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  };

  const gradients = [
    'from-blue-500 to-cyan-400',
    'from-violet-500 to-fuchsia-500',
    'from-orange-500 to-amber-500',
    'from-emerald-400 to-teal-500'
  ];
  const gradient = gradients[index % gradients.length];

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-5 relative overflow-hidden group">
      {/* Soft background glow */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-30 transition-opacity duration-500 pointer-events-none`} />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-3xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">{value}</p>
          <p className="text-slate-300 text-sm font-medium">{label}</p>
          {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} p-[1px] shadow-lg`}>
          <div className="w-full h-full bg-slate-900 rounded-[11px] flex items-center justify-center group-hover:bg-slate-800 transition-colors">
            <svg className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icons[icon] || icons.clipboard} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

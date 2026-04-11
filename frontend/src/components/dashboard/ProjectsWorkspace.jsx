function formatDue(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const diff = Math.ceil((d - today) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff < 0) return `Overdue by ${Math.abs(diff)} days`;
  return `Due in ${diff} days`;
}

function getTaskCountsForProject(tasks, projectId) {
  const projectTasks = (tasks || []).filter((t) => t.projectId === projectId);
  const done = projectTasks.filter((t) => t.status === 'Done').length;
  const remaining = projectTasks.length - done;
  return { total: projectTasks.length, done, remaining };
}

export default function ProjectsWorkspace({ projects, tasks = [], teams = [], onDeleteProject }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Projects Overview</h1>
      </div>
      {projects.length === 0 ? (
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
          <p className="text-slate-500">No projects yet. Use the + in the sidebar or Quick Actions to add one.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => {
            const { total, done, remaining } = getTaskCountsForProject(tasks, project.id);
            const projectTasks = tasks.filter((t) => t.projectId === project.id);
            const projectTeam = teams.find((t) => t.id === project.teamId);

            return (
              <div
                key={project.id}
                className="group relative flex flex-col p-6 rounded-2xl border border-slate-700/50 bg-slate-800/40 hover:bg-slate-800/60 hover:border-fuchsia-500/30 transition-all duration-300 shadow-xl"
              >
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-fuchsia-500/20 flex items-center justify-center text-fuchsia-400 font-bold shrink-0">
                      {project.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white truncate text-lg">{project.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400" />
                        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                          {projectTeam ? projectTeam.name : 'No Team Assigned'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {onDeleteProject && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete project"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-slate-400 text-sm line-clamp-2 italic mb-4">
                    "{project.description || 'No description provided.'}"
                  </p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-500">Project Vitality</span>
                      <span className="text-fuchsia-400 font-bold">{done + remaining ? Math.round((done / (done + remaining)) * 100) : 0}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-700/50 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-1000"
                        style={{ width: `${done + remaining ? Math.round((done / (done + remaining)) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-3">Tasks in progress</h4>
                    <div className="space-y-2">
                      {projectTasks.length > 0 ? (
                        projectTasks.slice(0, 3).map((task) => (
                          <div key={task.id} className="flex items-center gap-2 group/task">
                            <div className="w-1 h-1 rounded-full bg-slate-600 group-hover/task:bg-fuchsia-400 transition-colors" />
                            <span className="text-sm text-slate-300 group-hover/task:text-white transition-colors truncate">
                              {task.name}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-600 italic">No tasks assigned yet.</p>
                      )}
                      {projectTasks.length > 3 && (
                        <p className="text-[10px] text-fuchsia-500/60 pl-3">+{projectTasks.length - 3} more tasks...</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-700/50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {/* Placeholder avatars for project team members */}
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-slate-800 bg-slate-700 flex items-center justify-center text-[10px] text-slate-400 font-bold">
                          {String.fromCharCode(64 + i)}
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">Active Team</span>
                  </div>
                  <button
                    onClick={() => window.location.href = `/dashboard/projects/${project.id}`}
                    className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1"
                  >
                    View Details
                    <span>→</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

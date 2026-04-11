const priorityDot = {
  High: 'bg-red-400',
  Medium: 'bg-amber-400',
  Low: 'bg-emerald-400',
};

const priorityBadge = {
  High: 'bg-red-500/20 text-red-400 border-red-500/30',
  Medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

const statusColor = {
  Todo: 'text-slate-400',
  'In Progress': 'text-cyan-400',
  'Under Review': 'text-amber-400',
  Done: 'text-emerald-400',
};

export default function TasksWorkspace({ tasks, onDeleteTask, onMarkComplete }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Tasks</h1>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
          <p className="text-slate-500">No tasks yet. Use Create Task on the dashboard or Quick Actions to add one.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="dashboard-card flex items-center gap-3 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50"
            >
              {onDeleteTask && (
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Delete task"
                  aria-label="Delete task"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
              {onMarkComplete && task.status !== 'Done' && (
                <button
                  type="button"
                  onClick={() => onMarkComplete(task.id)}
                  className="shrink-0 w-6 h-6 rounded border-2 border-slate-500 hover:border-cyan-500 hover:bg-cyan-500/20 flex items-center justify-center transition-colors text-cyan-400"
                  title="Mark as done"
                  aria-label="Mark complete"
                >
                  <svg className="w-3.5 h-3.5 opacity-0 hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              )}
              {onMarkComplete && task.status === 'Done' && (
                <span className="shrink-0 w-6 h-6 rounded bg-emerald-500/20 flex items-center justify-center" title="Done">
                  <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
              )}
              <span
                className={`w-3 h-3 shrink-0 rounded-full ${priorityDot[task.priority] || priorityDot.Medium}`}
                title={task.priority}
              />
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${task.status === 'Done' ? 'text-slate-400 line-through' : 'text-white'}`}>{task.name}</p>
                {task.description && (
                  <p className="text-slate-500 text-sm truncate">{task.description}</p>
                )}
              </div>
              <span className={`text-sm font-medium shrink-0 ${statusColor[task.status] || statusColor.Todo}`}>
                {task.status}
              </span>
              <span
                className={`shrink-0 px-2 py-0.5 rounded text-xs border ${priorityBadge[task.priority] || priorityBadge.Medium}`}
              >
                {task.priority}
              </span>
              {task.assignee && (
                <span className="shrink-0 text-slate-500 text-sm">@{task.assignee}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

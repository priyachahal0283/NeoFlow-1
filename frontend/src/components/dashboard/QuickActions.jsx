// quick action buttons , add project , add task , invite member , delete project , delete task
// Modal forms for creating projects/tasks, inviting members with form validation
// invite functionality 


import { useState } from 'react';

const ICONS = {
  addProject: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
  addTask: 'M12 4v16m8-8H4',
  inviteMember: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z',
  deleteProject: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
  deleteTask: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
};

const PRIORITIES = ['High', 'Medium', 'Low'];
const TASK_STATUSES = ['Todo', 'In Progress', 'Under Review', 'Done'];
const PROJECT_STATUSES = ['Active', 'Completed'];

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
}

function Icon({ d }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  );
}

export default function QuickActions({
  projects,
  tasks,
  members,
  teams = [],
  onAddProject,
  onAddTask,
  onInviteMember,
  onDeleteProject,
  onDeleteTask,
  showButtons = true,
  activeModal,
  onCloseModal,
}) {
  const [internalModal, setInternalModal] = useState(null);
  const isControlled = activeModal !== undefined;
  const modal = isControlled ? activeModal : internalModal;
  const setModal = (value) => {
    if (!isControlled) setInternalModal(value);
    if (value === null && onCloseModal) onCloseModal();
  };

  // Add Project form
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    dueDate: '',
    status: 'Active',
    progress: 0,
    teamId: '',
  });

  // Add Task form
  const [taskForm, setTaskForm] = useState({
    name: '',
    description: '',
    priority: 'Medium',
    status: 'Todo',
    assignee: '',
  });

  // Invite Member form
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    role: 'Developer',
    teamId: '',
  });

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!projectForm.name.trim()) return;
    onAddProject({
      name: projectForm.name.trim(),
      description: projectForm.description.trim() || 'No description',
      dueDate: projectForm.dueDate || new Date().toISOString().slice(0, 10),
      status: projectForm.status,
      progress: Number(projectForm.progress) || 0,
      teamId: projectForm.teamId ? Number(projectForm.teamId) : undefined,
    });
    setProjectForm({ name: '', description: '', dueDate: '', status: 'Active', progress: 0, teamId: '' });
    setModal(null);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskForm.name.trim()) return;
    onAddTask({
      name: taskForm.name.trim(),
      description: taskForm.description.trim() || '',
      priority: taskForm.priority,
      status: taskForm.status,
      assignee: taskForm.assignee || undefined,
    });
    setTaskForm({ name: '', description: '', priority: 'Medium', status: 'Todo', assignee: '' });
    setModal(null);
  };

  const handleInviteMember = (e) => {
    e.preventDefault();
    if (!memberForm.name.trim() || !memberForm.email.trim()) return;
    onInviteMember({
      name: memberForm.name.trim(),
      email: memberForm.email.trim(),
      role: memberForm.role,
      teamId: memberForm.teamId ? Number(memberForm.teamId) : undefined,
    });
    setMemberForm({ name: '', email: '', role: 'Developer', teamId: '' });
    setModal(null);
  };

  const actions = [
    { key: 'addProject', label: 'Add Project', icon: ICONS.addProject },
    { key: 'addTask', label: 'Add Task', icon: ICONS.addTask },
    { key: 'inviteMember', label: 'Invite Member', icon: ICONS.inviteMember },
    { key: 'deleteProject', label: 'Delete Project', icon: ICONS.deleteProject },
    { key: 'deleteTask', label: 'Delete Task', icon: ICONS.deleteTask },
  ];

  return (
    <>
      {showButtons && (
        <div className="flex flex-wrap items-center gap-3">
          {actions.map((action) => (
            <button
              key={action.key}
              type="button"
              onClick={() => setModal(action.key)}
              className="glass-panel glass-panel-hover flex items-center gap-2.5 h-12 min-w-[140px] px-4 rounded-xl text-slate-300 hover:text-white transition-all"
            >
              <span className="w-8 h-8 shrink-0 rounded-lg bg-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
                <Icon d={action.icon} />
              </span>
              <span className="font-medium text-sm whitespace-nowrap">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Add Project Modal */}
      <Modal open={modal === 'addProject'} onClose={() => setModal(null)} title="Add Project">
        <form onSubmit={handleAddProject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Project name</label>
            <input
              type="text"
              value={projectForm.name}
              onChange={(e) => setProjectForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="e.g. API v2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
            <textarea
              value={projectForm.description}
              onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
              rows={2}
              placeholder="Brief description"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Due date</label>
            <input
              type="date"
              value={projectForm.dueDate}
              onChange={(e) => setProjectForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
            <select
              value={projectForm.status}
              onChange={(e) => setProjectForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Progress (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={projectForm.progress}
              onChange={(e) => setProjectForm((p) => ({ ...p, progress: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Assign to Team</label>
            <select
              value={projectForm.teamId}
              onChange={(e) => setProjectForm((p) => ({ ...p, teamId: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="">— None —</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-[length:200%_auto] text-white font-medium hover:bg-pos-100 shadow-lg shadow-fuchsia-500/20 transition-all hover:-translate-y-0.5"
            >
              Add Project
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={modal === 'addTask'} onClose={() => setModal(null)} title="Add Task">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Task name</label>
            <input
              type="text"
              value={taskForm.name}
              onChange={(e) => setTaskForm((t) => ({ ...t, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="e.g. Fix login bug"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
            <input
              type="text"
              value={taskForm.description}
              onChange={(e) => setTaskForm((t) => ({ ...t, description: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Priority</label>
            <select
              value={taskForm.priority}
              onChange={(e) => setTaskForm((t) => ({ ...t, priority: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
            <select
              value={taskForm.status}
              onChange={(e) => setTaskForm((t) => ({ ...t, status: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Assignee</label>
            <select
              value={taskForm.assignee}
              onChange={(e) => setTaskForm((t) => ({ ...t, assignee: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="">— None —</option>
              {members.map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-[length:200%_auto] text-white font-medium hover:bg-pos-100 shadow-lg shadow-fuchsia-500/20 transition-all hover:-translate-y-0.5"
            >
              Add Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Invite Member Modal */}
      <Modal open={modal === 'inviteMember'} onClose={() => setModal(null)} title="Invite Member">
        <form onSubmit={handleInviteMember} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input
              type="text"
              value={memberForm.name}
              onChange={(e) => setMemberForm((m) => ({ ...m, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="Full name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input
              type="email"
              value={memberForm.email}
              onChange={(e) => setMemberForm((m) => ({ ...m, email: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="email@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
            <select
              value={memberForm.role}
              onChange={(e) => setMemberForm((m) => ({ ...m, role: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="Manager">Manager</option>
              <option value="Developer">Developer</option>
              <option value="Designer">Designer</option>
              <option value="PM">PM</option>
              <option value="Lead Dev">Lead Dev</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Assign to Team</label>
            <select
              value={memberForm.teamId}
              onChange={(e) => setMemberForm((m) => ({ ...m, teamId: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <option value="">— None —</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 bg-[length:200%_auto] text-white font-medium hover:bg-pos-100 shadow-lg shadow-fuchsia-500/20 transition-all hover:-translate-y-0.5"
            >
              Invite
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Project Modal */}
      <Modal open={modal === 'deleteProject'} onClose={() => setModal(null)} title="Delete Project">
        <p className="text-slate-400 text-sm mb-4">Select a project to delete. This cannot be undone.</p>
        {projects.length === 0 ? (
          <p className="text-slate-500 text-sm py-4">No projects to delete.</p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {projects.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700"
              >
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{p.name}</p>
                  <p className="text-slate-500 text-xs truncate">{p.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteProject(p.id);
                    setModal(null);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-colors"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 pt-4 border-t border-slate-700">
          <button
            type="button"
            onClick={() => setModal(null)}
            className="w-full py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </Modal>

      {/* Delete Task Modal */}
      <Modal open={modal === 'deleteTask'} onClose={() => setModal(null)} title="Delete Task">
        <p className="text-slate-400 text-sm mb-4">Select a task to delete. This cannot be undone.</p>
        {tasks.length === 0 ? (
          <p className="text-slate-500 text-sm py-4">No tasks to delete.</p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700"
              >
                <div className="min-w-0">
                  <p className="text-white font-medium truncate">{t.name}</p>
                  <p className="text-slate-500 text-xs truncate">{t.description || t.priority}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTask(t.id);
                    setModal(null);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-colors"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 pt-4 border-t border-slate-700">
          <button
            type="button"
            onClick={() => setModal(null)}
            className="w-full py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </Modal>
    </>
  );
}

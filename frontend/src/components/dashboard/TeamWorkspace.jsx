import { useState } from 'react';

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

export default function TeamWorkspace({
  teams = [],
  members = [],
  projects = [],
  onCreateTeam,
  onDeleteTeam,
  onDeleteMember,
  onAddMemberToTeam,
  onAssignProjectToTeam,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(null); // teamId
  const [showAssignProjectModal, setShowAssignProjectModal] = useState(null); // teamId
  const [teamForm, setTeamForm] = useState({ name: '', description: '' });

  const handleCreateTeam = (e) => {
    e.preventDefault();
    if (!teamForm.name.trim()) return;
    onCreateTeam({
      name: teamForm.name.trim(),
      description: teamForm.description.trim() || '',
    });
    setTeamForm({ name: '', description: '' });
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Teams</h1>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-semibold text-sm hover:from-violet-400 hover:to-pink-400 transition-all"
        >
          <span className="text-lg leading-none">+</span>
          Create Team
        </button>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-12 text-center">
          <p className="text-slate-500">No teams yet. Create your first team to get started.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {teams.map((team) => {
            const teamMembers = members.filter((m) => team.memberIds?.includes(m.id));
            const teamProjects = projects.filter((p) => team.projectIds?.includes(p.id));

            // Available to add
            const availableMembers = members.filter((m) => !team.memberIds?.includes(m.id));
            const availableProjects = projects.filter((p) => !team.projectIds?.includes(p.id));

            return (
              <div
                key={team.id}
                className="dashboard-card rounded-xl bg-slate-800/60 p-6 border border-slate-700/50"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {onDeleteTeam && (
                        <button
                          type="button"
                          onClick={() => onDeleteTeam(team.id)}
                          className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete team"
                          aria-label="Delete team"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                      <h2 className="text-xl font-bold text-white">{team.name}</h2>
                    </div>
                    {team.description && (
                      <p className="text-slate-400 text-sm mb-4">{team.description}</p>
                    )}
                  </div>
                </div>

                {/* Team Members */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-300">Team Members ({teamMembers.length})</h3>
                    <button
                      type="button"
                      onClick={() => setShowAddMemberModal(team.id)}
                      className="text-xs font-medium text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1"
                    >
                      <span className="text-base leading-none">+</span>
                      Add Member
                    </button>
                  </div>
                  {teamMembers.length === 0 ? (
                    <p className="text-slate-500 text-sm italic">No members in this team.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {teamMembers.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/40 border border-slate-700/30 group hover:border-slate-600 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center text-white font-semibold text-xs shrink-0">
                            {member.avatar || (member.name || '?').charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-white text-sm truncate">{member.name}</p>
                            <p className="text-slate-500 text-xs truncate">{member.role || 'Member'}</p>
                          </div>
                          {onDeleteMember && (
                            <button
                              type="button"
                              onClick={() => onDeleteMember(member.id)}
                              className="shrink-0 p-1 rounded text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                              title="Remove member from app"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assigned Projects */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-300">Assigned Projects ({teamProjects.length})</h3>
                    <button
                      type="button"
                      onClick={() => setShowAssignProjectModal(team.id)}
                      className="text-xs font-medium text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1"
                    >
                      <span className="text-base leading-none">+</span>
                      Assign Project
                    </button>
                  </div>
                  {teamProjects.length === 0 ? (
                    <p className="text-slate-500 text-sm italic">No projects assigned to this team.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {teamProjects.map((project) => (
                        <div
                          key={project.id}
                          className="px-3 py-1.5 rounded-lg bg-fuchsia-500/10 text-fuchsia-400 text-sm font-medium border border-fuchsia-500/20 flex items-center gap-2"
                        >
                          {project.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Team Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Team">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Team name</label>
            <input
              type="text"
              value={teamForm.name}
              onChange={(e) => setTeamForm((t) => ({ ...t, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
              placeholder="e.g. Development Team"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
            <textarea
              value={teamForm.description}
              onChange={(e) => setTeamForm((t) => ({ ...t, description: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 resize-none"
              rows={3}
              placeholder="Brief description of the team"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="flex-1 py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-pink-500 text-white font-medium hover:from-violet-400 hover:to-pink-400 transition-all"
            >
              Create Team
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal
        open={showAddMemberModal !== null}
        onClose={() => setShowAddMemberModal(null)}
        title="Add Team Member"
      >
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {members.filter(m => !teams.find(t => t.id === showAddMemberModal)?.memberIds?.includes(m.id)).length === 0 ? (
            <p className="text-slate-500 text-center py-4">All available members are already in this team.</p>
          ) : (
            members
              .filter(m => !teams.find(t => t.id === showAddMemberModal)?.memberIds?.includes(m.id))
              .map(member => (
                <button
                  key={member.id}
                  onClick={() => {
                    onAddMemberToTeam(showAddMemberModal, member.id);
                    setShowAddMemberModal(null);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/80 hover:border-fuchsia-500/50 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center text-white font-semibold shadow-lg">
                    {member.avatar || member.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white font-medium">{member.name}</p>
                    <p className="text-slate-500 text-xs">{member.role}</p>
                  </div>
                </button>
              ))
          )}
        </div>
      </Modal>

      {/* Assign Project Modal */}
      <Modal
        open={showAssignProjectModal !== null}
        onClose={() => setShowAssignProjectModal(null)}
        title="Assign Project to Team"
      >
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {projects.filter(p => !teams.find(t => t.id === showAssignProjectModal)?.projectIds?.includes(p.id)).length === 0 ? (
            <p className="text-slate-500 text-center py-4">All projects are already assigned to this team.</p>
          ) : (
            projects
              .filter(p => !teams.find(t => t.id === showAssignProjectModal)?.projectIds?.includes(p.id))
              .map(project => (
                <button
                  key={project.id}
                  onClick={() => {
                    onAssignProjectToTeam(showAssignProjectModal, project.id);
                    setShowAssignProjectModal(null);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/80 hover:border-fuchsia-500/50 transition-all text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400 group-hover:bg-fuchsia-500/20 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-medium truncate">{project.name}</p>
                    <p className="text-slate-500 text-xs truncate">{project.status} • {project.progress}% completed</p>
                  </div>
                </button>
              ))
          )}
        </div>
      </Modal>
    </div>
  );
}

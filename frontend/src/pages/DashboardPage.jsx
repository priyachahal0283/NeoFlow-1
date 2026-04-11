import { useState, useCallback, useEffect } from 'react';
import { Outlet, useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import DashboardParticles from '../components/dashboard/DashboardParticles';
import QuickActions from '../components/dashboard/QuickActions';
import DashboardWorkspace from '../components/dashboard/DashboardWorkspace';
import ProjectsWorkspace from '../components/dashboard/ProjectsWorkspace';
import TeamWorkspace from '../components/dashboard/TeamWorkspace';
import CalendarWorkspace from '../components/dashboard/CalendarWorkspace';
import Workspace from '../components/dashboard/Workspace';

function nextId(items) {
  if (!items.length) return 1;
  return Math.max(...items.map((i) => (typeof i.id === 'number' ? i.id : 0))) + 1;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // State initialization helper
  const getInitialState = (key, defaultVal) => {
    if (!user?._id) return defaultVal;
    try {
      const stored = localStorage.getItem(`neoflow_${key}_${user._id}`);
      return stored ? JSON.parse(stored) : defaultVal;
    } catch (e) {
      console.error(`Error reading ${key} from localStorage`, e);
      return defaultVal;
    }
  };

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState(() => getInitialState('members', []));
  const [teams, setTeams] = useState(() => getInitialState('teams', []));
  const [quickModal, setQuickModal] = useState(null);

  // Sync state when user changes (e.g., login/logout without full unmount)
  useEffect(() => {
    if (user?._id) {
      api.get('/projects').then(res => setProjects(res.data.map(p => ({ ...p, id: p._id })))).catch(console.error);
      api.get('/tasks').then(res => setTasks(res.data.map(t => ({ ...t, id: t._id, projectId: t.project })))).catch(console.error);
      setMembers(getInitialState('members', []));
      setTeams(getInitialState('teams', []));
    } else {
      setProjects([]);
      setTasks([]);
      setMembers([]);
      setTeams([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  // Persist state to localStorage on every change
  useEffect(() => {
    if (user?._id) {
      localStorage.setItem(`neoflow_members_${user._id}`, JSON.stringify(members));
      localStorage.setItem(`neoflow_teams_${user._id}`, JSON.stringify(teams));
      // Clear out legacy local storage caches so they don't interfere
      localStorage.removeItem(`neoflow_projects_${user._id}`);
      localStorage.removeItem(`neoflow_tasks_${user._id}`);
    }
  }, [members, teams, user?._id]);

  // Determine current view based on location
  const currentView = location.pathname.includes('/projects/')
    ? 'projects'
    : location.pathname.includes('/team')
      ? 'team'
      : location.pathname.includes('/calendar')
        ? 'calendar'
        : 'dashboard';

  const selectedProjectId = projectId || null;
  const selectedProject = selectedProjectId != null ? projects.find((p) => String(p.id) === String(selectedProjectId)) ?? null : null;

  const addProject = useCallback(async (project) => {
    try {
      console.log("Attempting to add project to API:", project);
      const res = await api.post('/projects', project);
      console.log("API response received:", res.data);
      const newProjectId = res.data._id;
      setProjects((prev) => [...prev, { ...res.data, id: newProjectId }]);
      if (project.teamId) {
        setTeams((prev) => prev.map((t) => (t.id === project.teamId ? { ...t, projectIds: [...(t.projectIds || []), newProjectId] } : t)));
      }
      setQuickModal(null);
    } catch (err) {
      console.error("Failed to post project to API:", err);
      alert("Failed to create project: " + (err.response?.data?.message || err.message));
    }
  }, [projects]);

  const addTask = useCallback(async (task) => {
    try {
      const pId = selectedProjectId ?? projects[0]?.id;
      const res = await api.post('/tasks', { ...task, projectId: pId });
      setTasks((prev) => [...prev, { ...res.data, id: res.data._id, projectId: res.data.project }]);
      setQuickModal(null);
    } catch (err) {
      console.error(err);
    }
  }, [selectedProjectId, projects]);

  const inviteMember = useCallback((member) => {
    const newMemberId = nextId(members);
    setMembers((prev) => [
      ...prev,
      {
        ...member,
        id: newMemberId,
        tasksAssigned: 0,
        avatar: (member.name || '?').charAt(0).toUpperCase(),
        teamId: member.teamId,
      },
    ]);
    if (member.teamId) {
      setTeams((prev) => prev.map((t) => (t.id === member.teamId ? { ...t, memberIds: [...(t.memberIds || []), newMemberId] } : t)));
    }
    setQuickModal(null);
  }, [members]);

  const deleteProject = useCallback(async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      const project = projects.find((p) => p.id === id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setTasks((prev) => prev.filter((t) => t.projectId !== id));
      if (project?.teamId) {
        setTeams((prev) => prev.map((t) => (t.id === project.teamId ? { ...t, projectIds: t.projectIds?.filter((pid) => pid !== id) || [] } : t)));
      }
      if (selectedProjectId === id) navigate('/dashboard');
    } catch (err) {
      console.error("Failed to delete project:", err);
      alert("Failed to delete project: " + (err.response?.data?.message || err.message));
    }
  }, [projects, selectedProjectId, navigate]);

  const deleteTask = useCallback(async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Failed to delete task:", err);
      alert("Failed to delete task: " + (err.response?.data?.message || err.message));
    }
  }, []);

  const updateTask = useCallback(async (taskId, updates) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, updates);
      setTasks((prev) => prev.map((t) => (t.id === taskId || t.id === Number(taskId) ? { ...t, ...res.data } : t)));
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  }, []);

  const deleteMember = useCallback((id) => {
    const member = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (member?.teamId) {
      setTeams((prev) => prev.map((t) => (t.id === member.teamId ? { ...t, memberIds: t.memberIds?.filter((mid) => mid !== id) || [] } : t)));
    }
  }, [members]);

  const createTeam = useCallback((team) => {
    setTeams((prev) => [...prev, { ...team, id: nextId(prev), memberIds: [], projectIds: [] }]);
  }, []);

  const deleteTeam = useCallback((id) => {
    const team = teams.find((t) => t.id === id);
    if (team) {
      setMembers((prev) => prev.map((m) => (team.memberIds?.includes(m.id) ? { ...m, teamId: undefined } : m)));
      setProjects((prev) => prev.map((p) => (team.projectIds?.includes(p.id) ? { ...p, teamId: undefined } : p)));
    }
    setTeams((prev) => prev.filter((t) => t.id !== id));
  }, [teams]);

  const addMemberToTeam = useCallback((teamId, memberId) => {
    setTeams((prev) => prev.map((t) =>
      t.id === teamId
        ? { ...t, memberIds: [...new Set([...(t.memberIds || []), memberId])] }
        : t
    ));
    setMembers((prev) => prev.map((m) =>
      m.id === memberId
        ? { ...m, teamId }
        : m
    ));
  }, []);

  const assignProjectToTeam = useCallback((teamId, projectId) => {
    setTeams((prev) => prev.map((t) =>
      t.id === teamId
        ? { ...t, projectIds: [...new Set([...(t.projectIds || []), projectId])] }
        : t
    ));
    setProjects((prev) => prev.map((p) =>
      p.id === projectId
        ? { ...p, teamId }
        : p
    ));
  }, []);

  const tasksForSelectedProject = selectedProjectId != null
    ? tasks.filter((t) => String(t.projectId) === String(selectedProjectId))
    : [];

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Abstract Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-600/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen z-0" />
      <div className="absolute top-[40%] left-[30%] w-[20%] h-[20%] bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen z-0" />

      <div className="relative z-10">
        <DashboardParticles />
      </div>
      <DashboardSidebar
        currentView={currentView}
        onViewChange={(view) => {
          if (view === 'dashboard') navigate('/dashboard');
          else if (view === 'team') navigate('/dashboard/team');
          else if (view === 'projects') navigate('/dashboard/projects');
          else if (view === 'calendar') navigate('/dashboard/calendar');
          else navigate(`/dashboard/${view}`);
        }}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onSelectProject={(id) => navigate(`/dashboard/projects/${id}`)}
        onAddProjectClick={() => setQuickModal('addProject')}
        onInviteClick={() => setQuickModal('inviteMember')}
        userName={user?.name || 'User'}
        userRole={user?.role || 'Member'}
      />
      <div className="ml-64 min-h-screen pl-8 pr-6 pt-8 pb-6 lg:pl-10 lg:pr-8 relative z-30">
        {location.pathname === '/dashboard' || location.pathname === '/dashboard/' ? (
          <Workspace projects={projects} onAddProjectClick={() => setQuickModal('addProject')} userName={user?.name || 'User'} />
        ) : location.pathname === '/dashboard/projects' || location.pathname === '/dashboard/projects/' ? (
          <ProjectsWorkspace projects={projects} tasks={tasks} teams={teams} onDeleteProject={deleteProject} />
        ) : location.pathname.includes('/calendar') ? (
          <CalendarWorkspace tasks={tasks} onUpdateTask={updateTask} />
        ) : location.pathname.includes('/projects/') ? (
          <DashboardWorkspace
            userName={user?.name || 'User'}
            projects={projects}
            tasks={tasksForSelectedProject}
            members={members}
            selectedProject={selectedProject}
            onCreateTask={() => setQuickModal('addTask')}
            onDeleteTask={deleteTask}
            onUpdateTask={updateTask}
          />
        ) : location.pathname.includes('/team') ? (
          <TeamWorkspace
            teams={teams}
            members={members}
            projects={projects}
            onCreateTeam={createTeam}
            onDeleteTeam={deleteTeam}
            onDeleteMember={deleteMember}
            onAddMemberToTeam={addMemberToTeam}
            onAssignProjectToTeam={assignProjectToTeam}
          />
        ) : (
          <div className="text-slate-500">View not found</div>
        )}
      </div>
      <QuickActions
        projects={projects}
        tasks={tasks}
        members={members}
        teams={teams}
        onAddProject={addProject}
        onAddTask={addTask}
        onInviteMember={inviteMember}
        onDeleteProject={deleteProject}
        onDeleteTask={deleteTask}
        showButtons={false}
        activeModal={quickModal}
        onCloseModal={() => setQuickModal(null)}
      />
    </div>
  );
}

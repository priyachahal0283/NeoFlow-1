export const stats = {
  totalProjects: 12,
  activeTasks: 24,
  completedTasks: 88,
  teamMembers: 8,
};

export const recentProjects = [
  {
    id: 1,
    name: 'Setup CI/CD Pipeline',
    progress: 40,
    dueDate: '2025-02-22',
    status: 'Active',
    description: 'Automating deployment process for the dev team.',
    teamId: 1,
  },
  {
    id: 2,
    name: 'Update Brand Guidelines',
    progress: 80,
    dueDate: '2025-02-18',
    status: 'Active',
    description: 'Minor revision on logo usage guide for design team.',
    teamId: 1,
  },
  {
    id: 3,
    name: 'Q1 Marketing Campaign',
    progress: 100,
    dueDate: '2025-01-31',
    status: 'Completed',
    description: 'Launch assets and landing pages for Q1.',
    teamId: 2,
  },
];

export const todayTasks = [
  { id: 1, projectId: 1, name: 'Fix API Timeout Issue', priority: 'High', status: 'In Progress', description: 'Debug and resolve timeout in auth endpoint' },
  { id: 2, projectId: 1, name: 'Finalize Product Catalog', priority: 'Medium', status: 'Todo', description: 'Review and approve catalog copy' },
  { id: 3, projectId: 2, name: 'Create Dashboard Analytics', priority: 'Low', status: 'Todo', description: 'Wire up charts for weekly report' },
  { id: 4, projectId: 2, name: 'Design Task Review', priority: 'High', status: 'Done', description: 'Review Figma mockups for checkout' },
];

export const activityFeed = [
  { id: 1, type: 'completed', text: 'Priya completed Design Task', time: '10 min ago' },
  { id: 2, type: 'project', text: 'New project "API v2" added', time: '1 hour ago' },
  { id: 3, type: 'assigned', text: 'Task assigned to John', time: '2 hours ago' },
  { id: 4, type: 'completed', text: 'Marcus completed Fix API Timeout', time: '3 hours ago' },
  { id: 5, type: 'project', text: 'Project "Brand Guidelines" updated', time: '5 hours ago' },
];

export const kanbanTasks = {
  todo: [
    { id: 'k1', title: 'Write API documentation', assignee: 'John' },
    { id: 'k2', title: 'Setup staging environment', assignee: 'Priya' },
  ],
  inProgress: [
    { id: 'k3', title: 'Fix API Timeout Issue', assignee: 'Marcus' },
    { id: 'k4', title: 'Finalize Product Catalog', assignee: 'Elena' },
  ],
  done: [
    { id: 'k5', title: 'Design Task Review', assignee: 'Priya' },
    { id: 'k6', title: 'Deploy auth service', assignee: 'John' },
  ],
};

export const deadlineReminder = {
  dueToday: [
    { id: 1, title: 'Fix API Timeout Issue', time: 'Today, 6:00 PM' },
    { id: 2, title: 'Submit weekly report', time: 'Today, 11:59 PM' },
  ],
  dueThisWeek: [
    { id: 3, title: 'Update Brand Guidelines', time: 'Wed, Feb 18' },
    { id: 4, title: 'CI/CD Pipeline review', time: 'Fri, Feb 20' },
    { id: 5, title: 'Sprint planning', time: 'Sat, Feb 21' },
  ],
};

export const teamMembers = [
  { id: 1, name: 'Annisa Azizah', role: 'Manager', tasksAssigned: 12, avatar: 'A', teamId: 1 },
  { id: 2, name: 'John Smith', role: 'Developer', tasksAssigned: 8, avatar: 'J', teamId: 1 },
  { id: 3, name: 'Priya Sharma', role: 'Designer', tasksAssigned: 6, avatar: 'P', teamId: 1 },
  { id: 4, name: 'Marcus Webb', role: 'Lead Dev', tasksAssigned: 10, avatar: 'M', teamId: 2 },
  { id: 5, name: 'Elena Rodriguez', role: 'PM', tasksAssigned: 14, avatar: 'E', teamId: 2 },
];

export const teams = [
  {
    id: 1,
    name: 'Development Team',
    description: 'Core engineering and development',
    memberIds: [1, 2, 3],
    projectIds: [1, 2],
  },
  {
    id: 2,
    name: 'Marketing Team',
    description: 'Marketing and campaigns',
    memberIds: [4, 5],
    projectIds: [3],
  },
];

import { useNavigate } from 'react-router-dom';

export default function Workspace({ projects = [], onAddProjectClick, userName = 'User' }) {
    const navigate = useNavigate();

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back, {userName}!</h1>
                <h2 className="text-xl font-semibold text-slate-300">Your Workspaces</h2>
                <p className="text-slate-400">Select a project to continue or create a new one.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* Create New Project Card */}
                <button
                    onClick={onAddProjectClick}
                    className="group relative flex flex-col items-center justify-center gap-4 p-8 rounded-2xl border-2 border-dashed border-slate-700/50 bg-slate-800/20 hover:bg-fuchsia-500/5 hover:border-fuchsia-500/40 transition-all duration-300"
                >
                    <div className="w-14 h-14 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:bg-fuchsia-500 group-hover:text-white transition-all duration-300 shadow-lg">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-semibold text-white group-hover:text-fuchsia-400 transition-colors">New Project</p>
                        <p className="text-sm text-slate-500">Create a blank canvas</p>
                    </div>
                </button>

                {/* Project Cards */}
                {projects.map((project) => (
                    <button
                        key={project.id}
                        onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                        className="group relative flex flex-col p-6 rounded-2xl border border-slate-700/50 bg-slate-800/40 hover:bg-slate-800/60 hover:border-fuchsia-500/30 transition-all duration-300 text-left shadow-lg hover:shadow-fuchsia-500/5"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center text-white font-bold text-xl shadow-lg ring-4 ring-slate-900">
                                {project.name.charAt(0)}
                            </div>
                            <div className="px-2 py-1 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                Active
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-white group-hover:text-fuchsia-400 transition-colors truncate">
                            {project.name}
                        </h3>
                        <p className="text-slate-400 text-sm mb-6 line-clamp-2">
                            {project.description || 'No description provided for this project.'}
                        </p>

                        <div className="mt-auto space-y-3">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-500">Progress</span>
                                <span className="text-fuchsia-400 font-semibold">{project.progress || 0}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-500"
                                    style={{ width: `${project.progress || 0}%` }}
                                />
                            </div>
                        </div>

                        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                            <svg className="w-5 h-5 text-fuchsia-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}

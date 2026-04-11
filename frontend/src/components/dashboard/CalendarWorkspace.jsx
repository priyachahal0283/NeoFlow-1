import { useState, useMemo } from 'react';

const PRIORITY_COLORS = {
    High: 'bg-red-500/10 text-red-400 border-red-500/20',
    Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

const PRIORITY_DOTS = {
    High: 'bg-red-500',
    Medium: 'bg-amber-500',
    Low: 'bg-emerald-500',
};

export default function CalendarWorkspace({ tasks, onUpdateTask }) {
    const [view, setView] = useState('Month'); // 'Month', 'Week', 'Day'
    const [currentDate, setCurrentDate] = useState(new Date());

    const navigateDate = (direction) => {
        const newDate = new Date(currentDate);
        if (view === 'Month') {
            newDate.setMonth(newDate.getMonth() + direction);
        } else if (view === 'Week') {
            newDate.setDate(newDate.getDate() + direction * 7);
        } else {
            newDate.setDate(newDate.getDate() + direction);
        }
        setCurrentDate(newDate);
    };

    const resetDate = () => setCurrentDate(new Date());

    const daysInMonth = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        const days = [];
        // Previous month padding
        const prevMonthLastDate = new Date(year, month, 0).getDate();
        for (let i = firstDay - 1; i >= 0; i--) {
            days.push({ day: prevMonthLastDate - i, month: month - 1, year, isCurrentMonth: false });
        }
        // Current month
        for (let i = 1; i <= lastDate; i++) {
            days.push({ day: i, month, year, isCurrentMonth: true });
        }
        // Next month padding
        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) {
            days.push({ day: i, month: month + 1, year, isCurrentMonth: false });
        }
        return days;
    }, [currentDate]);

    const weekDays = useMemo(() => {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        const days = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }
        return days;
    }, [currentDate]);

    const getTasksForDate = (date) => {
        return tasks.filter(task => {
            if (!task.dueDate) return false;
            const taskDate = new Date(task.dueDate);
            return taskDate.getDate() === date.day &&
                taskDate.getMonth() === date.month &&
                taskDate.getFullYear() === date.year;
        });
    };

    const getTasksForFullDate = (date) => {
        return tasks.filter(task => {
            if (!task.dueDate) return false;
            const taskDate = new Date(task.dueDate);
            return taskDate.toDateString() === date.toDateString();
        });
    };

    // Drag and Drop handlers
    const onDragStart = (e, taskId) => {
        e.dataTransfer.setData('taskId', taskId);
    };

    const onDrop = (e, date) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        const newDate = new Date(date.year, date.month, date.day);
        onUpdateTask(taskId, { dueDate: newDate.toISOString().split('T')[0] });
    };

    const onDropFullDate = (e, date) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        onUpdateTask(taskId, { dueDate: date.toISOString().split('T')[0] });
    };

    const onDragOver = (e) => e.preventDefault();

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] animate-fade-in">
            {/* Header Controls */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-6">
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Calendar
                    </h1>
                    <div className="flex items-center bg-slate-800/50 rounded-lg p-1 border border-slate-700/50">
                        {['Month', 'Week', 'Day'].map((v) => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${view === v ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg border border-slate-700/50 p-1">
                        <button onClick={() => navigateDate(-1)} className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <span className="text-sm font-bold text-white px-4 min-w-[140px] text-center">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric', day: view !== 'Month' ? 'numeric' : undefined })}
                        </span>
                        <button onClick={() => navigateDate(1)} className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 hover:text-white transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>
                    </div>
                    <button onClick={resetDate} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition-colors">
                        Today
                    </button>
                </div>
            </div>

            {/* Main Calendar Content */}
            <div className="flex-1 overflow-hidden bg-slate-900/40 rounded-2xl border border-slate-800/60 backdrop-blur-sm">
                {view === 'Month' && (
                    <div className="h-full flex flex-col">
                        <div className="grid grid-cols-7 border-b border-slate-800/60">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                                <div key={d} className="py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">{d}</div>
                            ))}
                        </div>
                        <div className="flex-1 grid grid-cols-7">
                            {daysInMonth.map((dayObj, i) => {
                                const dayTasks = getTasksForDate(dayObj);
                                const isToday = new Date().toDateString() === new Date(dayObj.year, dayObj.month, dayObj.day).toDateString();

                                return (
                                    <div
                                        key={i}
                                        onDragOver={onDragOver}
                                        onDrop={(e) => onDrop(e, dayObj)}
                                        className={`min-h-[100px] border-r border-b border-slate-800/40 p-2 transition-colors hover:bg-slate-800/20 ${dayObj.isCurrentMonth ? '' : 'opacity-25'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-2">
                                            <span className={`text-xs font-bold ${isToday ? 'w-6 h-6 rounded-full bg-cyan-500 text-white flex items-center justify-center' : 'text-slate-400'}`}>
                                                {dayObj.day}
                                            </span>
                                        </div>
                                        <div className="space-y-1">
                                            {dayTasks.slice(0, 3).map((task) => (
                                                <div
                                                    key={task.id}
                                                    draggable
                                                    onDragStart={(e) => onDragStart(e, task.id)}
                                                    className={`px-2 py-1 rounded text-[10px] font-medium border truncate cursor-grab active:cursor-grabbing transition-all hover:scale-[1.02] ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Medium
                                                        }`}
                                                >
                                                    {task.name}
                                                </div>
                                            ))}
                                            {dayTasks.length > 3 && (
                                                <div className="text-[9px] text-slate-500 font-bold pl-1">
                                                    +{dayTasks.length - 3} more
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {view === 'Week' && (
                    <div className="h-full flex flex-col">
                        <div className="grid grid-cols-7 border-b border-slate-800/60">
                            {weekDays.map((date, i) => {
                                const isToday = new Date().toDateString() === date.toDateString();
                                return (
                                    <div key={i} className="py-4 text-center border-r border-slate-800/40">
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                                            {date.toLocaleDateString('en-US', { weekday: 'short' })}
                                        </div>
                                        <div className={`inline-flex w-8 h-8 items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-white'
                                            }`}>
                                            {date.getDate()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="flex-1 grid grid-cols-7 overflow-y-auto">
                            {weekDays.map((date, i) => (
                                <div
                                    key={i}
                                    onDragOver={onDragOver}
                                    onDrop={(e) => onDropFullDate(e, date)}
                                    className="min-h-full border-r border-slate-800/40 p-3 bg-slate-900/20"
                                >
                                    <div className="space-y-2">
                                        {getTasksForFullDate(date).map((task) => (
                                            <div
                                                key={task.id}
                                                draggable
                                                onDragStart={(e) => onDragStart(e, task.id)}
                                                className={`p-3 rounded-xl border-l-4 border shadow-sm cursor-grab active:cursor-grabbing hover:translate-y-[-2px] transition-all ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Medium
                                                    }`}
                                            >
                                                <p className="text-xs font-bold mb-1 truncate">{task.name}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOTS[task.priority] || PRIORITY_DOTS.Medium}`} />
                                                    <span className="text-[9px] opacity-70 uppercase font-bold tracking-wider">{task.priority}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {view === 'Day' && (
                    <div className="h-full flex flex-col overflow-y-auto p-8">
                        <div className="max-w-3xl mx-auto w-full">
                            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-800">
                                <div className="text-6xl font-black text-white/10">{currentDate.getDate()}</div>
                                <div>
                                    <h2 className="text-3xl font-bold text-white mb-1">
                                        {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                                    </h2>
                                    <p className="text-cyan-400 font-medium tracking-wide items-center flex gap-2">
                                        <span className="w-2 h-2 rounded-full bg-cyan-500" />
                                        {currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>

                            <div
                                onDragOver={onDragOver}
                                onDrop={(e) => onDropFullDate(e, currentDate)}
                                className="space-y-4"
                            >
                                {getTasksForFullDate(currentDate).length > 0 ? (
                                    getTasksForFullDate(currentDate).map((task) => (
                                        <div
                                            key={task.id}
                                            draggable
                                            onDragStart={(e) => onDragStart(e, task.id)}
                                            className={`flex items-center gap-4 p-5 rounded-2xl border bg-slate-800/40 hover:bg-slate-800/60 transition-all cursor-grab active:cursor-grabbing ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Medium
                                                }`}
                                        >
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg bg-cyan-500/10 text-cyan-400`}>
                                                {task.name.charAt(0)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-white font-bold text-lg mb-1">{task.name}</h4>
                                                <p className="text-slate-400 text-sm italic">"{task.description || 'No focus specified for this task.'}"</p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Medium}`}>
                                                    {task.priority} Priority
                                                </span>
                                                <span className="text-slate-500 text-[10px] font-medium tracking-wider">DUE AT 06:00 PM</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-20 text-center">
                                        <div className="w-20 h-20 rounded-full bg-slate-800/40 flex items-center justify-center mx-auto mb-6 border border-slate-700/50">
                                            <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-2">No tasks scheduled</h3>
                                        <p className="text-slate-500">Enjoy your clear day or drag a task here to schedule it.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

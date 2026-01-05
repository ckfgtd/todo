import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Plus,
  Calendar,
  Clock,
  Star,
  Check,
  X,
  List,
  Home,
  Download,
  FileText,
  Moon,
  Sun,
  MoreVertical,
  ChevronDown
} from 'lucide-react';

// Sample Data
const SAMPLE_LISTS = [
  { id: 1, name: '我的任务', icon: Home, count: 5 },
  { id: 2, name: '已加星标', icon: Star, count: 3 },
  { id: 3, name: '1-重要且紧急', icon: List, count: 2 },
  { id: 4, name: '工作项目', icon: List, count: 4 },
];

const SAMPLE_TASKS = [
  {
    id: 1,
    title: '完成项目报告',
    details: '需要在周五之前提交季度项目报告，包含所有数据分析部分',
    completed: false,
    starred: true,
    dueDate: '2026-01-10',
    dueTime: '14:00',
    subtasks: [
      { id: 1, title: '收集数据', completed: true },
      { id: 2, title: '分析数据', completed: false },
      { id: 3, title: '撰写报告', completed: false },
    ],
    listId: 1
  },
  {
    id: 2,
    title: '团队会议',
    details: '讨论下周的工作计划和任务分配',
    completed: false,
    starred: false,
    dueDate: '2026-01-06',
    dueTime: '10:00',
    subtasks: [],
    listId: 1
  },
  {
    id: 3,
    title: '代码审查',
    details: '审查新功能的代码提交',
    completed: true,
    starred: false,
    dueDate: '2026-01-05',
    subtasks: [],
    listId: 1
  },
  {
    id: 4,
    title: '更新文档',
    details: '',
    completed: false,
    starred: true,
    dueDate: '',
    subtasks: [
      { id: 1, title: 'API文档', completed: false },
      { id: 2, title: '用户手册', completed: false },
    ],
    listId: 1
  },
  {
    id: 5,
    title: '准备演示文稿',
    details: '为客户演示准备PPT',
    completed: false,
    starred: false,
    dueDate: '2026-01-08',
    subtasks: [],
    listId: 1
  },
];

// Custom Icons
const SortIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <line x1="7" y1="12" x2="17" y2="12"></line>
    <line x1="10" y1="18" x2="14" y2="18"></line>
  </svg>
);

const EditIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
);

const App = () => {
  const [isDark, setIsDark] = useState(false);
  const [lists] = useState(SAMPLE_LISTS);
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [activeList, setActiveList] = useState(1);
  const [selectedTask, setSelectedTask] = useState(null);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isAddTaskExpanded, setIsAddTaskExpanded] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const menuRef = useRef(null);
  const dateRef = useRef(null);

  useEffect(() => {
    const isDesktop = window.innerWidth >= 768;
    setLeftSidebarOpen(isDesktop);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
      if (dateRef.current && !dateRef.current.contains(event.target)) {
        setShowDatePicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => setIsDark(!isDark);

  const colors = isDark ? {
    background: '#1E1F20',
    secondary: '#2D2E30',
    text: '#E3E3E3',
    accent: '#A8C7FA',
    accentBg: 'rgba(168, 199, 250, 0.15)',
    border: '#3D3E40',
    hover: '#3D3E40',
    inputBg: '#2D2E30'
  } : {
    background: '#FFFFFF',
    secondary: '#F8F9FA',
    text: '#202124',
    accent: '#1A73E8',
    accentBg: 'rgba(26, 115, 232, 0.1)',
    border: '#E0E0E0',
    hover: '#F1F3F4',
    inputBg: '#FFFFFF'
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setRightSidebarOpen(true);
  };

  const handleToggleTask = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, completed: !task.completed }
        : task
    ));
  };

  const handleStarToggle = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, starred: !task.starred }
        : task
    ));
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.background, color: colors.text, fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <header style={{ borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!leftSidebarOpen && (
              <button
                onClick={() => setLeftSidebarOpen(true)}
                style={{ backgroundColor: colors.hover, border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}
              >
                <Menu size={20} color={colors.text} />
              </button>
            )}
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 500 }}>任务</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Date Picker */}
            <div ref={dateRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                style={{ backgroundColor: colors.hover, border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}
              >
                <Calendar size={20} color={colors.text} />
              </button>

              {showDatePicker && (
                <div style={{ position: 'absolute', right: 0, top: '48px', width: '320px', backgroundColor: colors.secondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100 }}>
                  <div style={{ fontWeight: 500, marginBottom: '12px' }}>选择日期</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
                    {['日', '一', '二', '三', '四', '五', '六'].map((day, i) => (
                      <div key={i} style={{ textAlign: 'center', fontSize: '12px', padding: '8px 0', opacity: 0.6 }}>{day}</div>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                    {Array.from({ length: 31 }, (_, i) => {
                      const day = i + 1;
                      return (
                        <button
                          key={i}
                          onClick={() => setShowDatePicker(false)}
                          style={{ padding: '8px 0', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', borderRadius: '4px' }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              style={{ backgroundColor: colors.hover, border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}
            >
              {isDark ? <Sun size={20} color={colors.text} /> : <Moon size={20} color={colors.text} />}
            </button>

            {/* More Menu */}
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                style={{ backgroundColor: colors.hover, border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}
              >
                <MoreVertical size={20} color={colors.text} />
              </button>

              {showMenu && (
                <div style={{ position: 'absolute', right: 0, top: '48px', width: '224px', backgroundColor: colors.secondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '8px 0', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100 }}>
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                    <SortIcon size={18} color={colors.text} />
                    <span>排序</span>
                  </button>
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                    <EditIcon size={18} color={colors.text} />
                    <span>重命名列表</span>
                  </button>
                  <hr style={{ border: 'none', borderTop: `1px solid ${colors.border}`, margin: '8px 0' }} />
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                    <FileText size={18} color={colors.text} />
                    <span>导出为Markdown</span>
                  </button>
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                    <Download size={18} color={colors.text} />
                    <span>导出为HTML</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar */}
        {leftSidebarOpen && (
          <>
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 40 }} onClick={() => setLeftSidebarOpen(false)} className="md:hidden"></div>
            <aside style={{ position: 'fixed', left: 0, top: 0, height: '100%', zIndex: 50, width: '288px', backgroundColor: colors.background, borderRight: `1px solid ${colors.border}`, transform: leftSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.3s ease' }} className="md:!relative md:!translate-x-0">
              <div style={{ padding: '16px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: 500, marginBottom: '16px', padding: '0 12px', opacity: 0.6 }}>列表</h2>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {lists.map((list) => {
                    const Icon = list.icon;
                    const isActive = activeList === list.id;

                    return (
                      <button
                        key={list.id}
                        onClick={() => {
                          setActiveList(list.id);
                          if (window.innerWidth < 768) setLeftSidebarOpen(false);
                        }}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', border: 'none', backgroundColor: isActive ? colors.accentBg : 'transparent', color: isActive ? colors.accent : colors.text, cursor: 'pointer' }}
                      >
                        <Icon size={20} />
                        <span style={{ flex: 1, textAlign: 'left', fontWeight: 500 }}>{list.name}</span>
                        {list.count > 0 && (
                          <span style={{ fontSize: '14px', opacity: 0.6 }}>{list.count}</span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <button style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', marginTop: '16px' }}>
                  <Plus size={20} />
                  <span style={{ fontWeight: 500 }}>新建列表</span>
                </button>
              </div>
            </aside>
          </>
        )}

        {/* Main Content */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          {/* List Header */}
          <div style={{ padding: '12px 16px', borderBottom: `1px solid ${colors.border}` }}>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 500 }}>
              {lists.find(l => l.id === activeList)?.name || '任务列表'}
            </h2>
          </div>

          {/* Task List */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {tasks.filter(t => !t.completed).map((task) => (
              <div
                key={task.id}
                onClick={() => handleTaskClick(task)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 16px', cursor: 'pointer' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleTask(task.id);
                  }}
                  style={{ marginTop: '2px', flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${task.completed ? colors.accent : colors.border}`, backgroundColor: task.completed ? colors.accent : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {task.completed && <Check size={14} color="#FFFFFF" />}
                  </div>
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    {task.dueDate && (
                      <span style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.7 }}>
                        <Calendar size={12} />
                        {task.dueDate}
                        {task.dueTime && ` ${task.dueTime}`}
                      </span>
                    )}
                    {task.details && (
                      <span style={{ fontSize: '12px', opacity: 0.7 }}>有详情</span>
                    )}
                    {task.subtasks.length > 0 && (
                      <span style={{ fontSize: '12px', opacity: 0.7 }}>
                        {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} 子任务
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStarToggle(task.id);
                  }}
                  style={{ flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}
                >
                  {task.starred ? (
                    <Star size={18} color={colors.accent} fill="currentColor" />
                  ) : (
                    <Star size={18} color={colors.text} fill="none" />
                  )}
                </button>
              </div>
            ))}

            {tasks.filter(t => t.completed).length > 0 && (
              <>
                <div style={{ padding: '8px 16px', fontSize: '14px', opacity: 0.6 }}>已完成</div>
                {tasks.filter(t => t.completed).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleTaskClick(task)}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 16px', cursor: 'pointer', opacity: 0.6 }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTask(task.id);
                      }}
                      style={{ marginTop: '2px', flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${colors.accent}`, backgroundColor: colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={14} color="#FFFFFF" />
                      </div>
                    </button>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500, textDecoration: 'line-through' }}>{task.title}</div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Add Task */}
            <div style={{ borderTop: `1px solid ${colors.border}` }}>
              <div style={{ padding: '16px', backgroundColor: isAddTaskExpanded ? colors.secondary : 'transparent' }}>
                {!isAddTaskExpanded ? (
                  <button
                    onClick={() => setIsAddTaskExpanded(true)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}
                  >
                    <Plus size={20} />
                    <span>添加任务</span>
                  </button>
                ) : (
                  <div>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="任务标题"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${colors.border}`, backgroundColor: colors.inputBg, color: colors.text, fontSize: '14px', marginBottom: '12px' }}
                      autoFocus
                    />

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}>
                        <Calendar size={16} />
                        <span style={{ fontSize: '14px' }}>添加日期</span>
                      </button>
                      <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}>
                        <Clock size={16} />
                        <span style={{ fontSize: '14px' }}>添加详情</span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => {
                          if (newTaskTitle.trim()) {
                            setNewTaskTitle('');
                            setIsAddTaskExpanded(false);
                          }
                        }}
                        style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: colors.accent, color: '#FFFFFF', cursor: 'pointer' }}
                      >
                        添加
                      </button>
                      <button
                        onClick={() => {
                          setIsAddTaskExpanded(false);
                          setNewTaskTitle('');
                        }}
                        style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}
                      >
                        取消
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar */}
        {rightSidebarOpen && selectedTask && (
          <>
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 40 }} onClick={() => setRightSidebarOpen(false)} className="md:hidden"></div>
            <aside style={{ position: 'fixed', right: 0, top: 0, height: '100%', zIndex: 50, width: '100%', backgroundColor: colors.background, borderLeft: `1px solid ${colors.border}`, display: 'flex', flexDirection: 'column' }} className="md:!relative md:!w-96">
              {/* Header */}
              <div style={{ padding: '16px', borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => setRightSidebarOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }} className="md:hidden">
                    <X size={24} color={colors.text} />
                  </button>
                  <h3 style={{ margin: 0, fontWeight: 500 }}>任务详情</h3>
                </div>

                <div style={{ display: 'flex', gap: '4px' }}>
                  <button style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '8px' }}>
                    {selectedTask.starred ? (
                      <Star size={20} color={colors.accent} fill="currentColor" />
                    ) : (
                      <Star size={20} color={colors.text} />
                    )}
                  </button>
                  <button style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '8px' }}>
                    <MoreVertical size={20} color={colors.text} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                <input
                  type="text"
                  defaultValue={selectedTask.title}
                  style={{ width: '100%', fontSize: '20px', fontWeight: 500, backgroundColor: 'transparent', border: 'none', outline: 'none', color: colors.text, padding: '8px 8px', marginBottom: '16px' }}
                  placeholder="任务标题"
                />

                <textarea
                  defaultValue={selectedTask.details}
                  style={{ width: '100%', backgroundColor: 'transparent', border: 'none', outline: 'none', resize: 'none', color: colors.text, padding: '8px 8px', minHeight: '100px', marginBottom: '16px' }}
                  placeholder="添加详情"
                />

                {selectedTask.dueDate && (
                  <div style={{ backgroundColor: colors.secondary, display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', marginBottom: '16px' }}>
                    <Calendar size={18} color={colors.text} />
                    <span>{selectedTask.dueDate}{selectedTask.dueTime && ` ${selectedTask.dueTime}`}</span>
                  </div>
                )}

                {selectedTask.subtasks && selectedTask.subtasks.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 500, opacity: 0.7 }}>子任务</h4>
                    {selectedTask.subtasks.map((subtask) => (
                      <div key={subtask.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 12px', borderRadius: '8px', marginBottom: '4px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: `2px solid ${subtask.completed ? colors.accent : colors.border}`, backgroundColor: subtask.completed ? colors.accent : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {subtask.completed && <Check size={10} color="#FFFFFF" />}
                        </div>
                        <span style={{ flex: 1, textDecoration: subtask.completed ? 'line-through' : 'none', opacity: subtask.completed ? 0.6 : 1 }}>{subtask.title}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <List size={18} />
                    <span>列表</span>
                  </div>
                  <ChevronDown size={16} />
                </button>
              </div>

              {/* Footer */}
              <div style={{ padding: '16px', borderTop: `1px solid ${colors.border}` }}>
                <button style={{ width: '100%', padding: '8px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer' }}>
                  删除任务
                </button>
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  );
};

export default App;

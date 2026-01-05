import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Plus,
  Calendar,
  Clock,
  Star,
  Check,
  CheckCircle2,
  X,
  List,
  Home,
  Download,
  FileText,
  Moon,
  Sun,
  MoreVertical,
  ChevronDown,
  ChevronRight,
  GripVertical,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  Trash2,
  PlusSquare,
  PlusCircle,
  AlignLeft
} from 'lucide-react';

// Sample Data - Updated with nested subtasks
const SAMPLE_LISTS = [
  { id: 1, name: '我的任务', icon: Home, count: 5 },
  { id: 2, name: '已加星标', icon: Star, count: 3 },
  { id: 3, name: '1-重要且紧急', icon: List, count: 2 },
  { id: 4, name: '2-重要不紧急', icon: List, count: 4 },
  { id: 5, name: '3-不重要但紧急', icon: List, count: 2 },
  { id: 6, name: '4-不重要不紧急', icon: List, count: 1 },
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
      { id: 101, title: '收集数据', completed: true },
      { id: 102, title: '分析数据', completed: false },
      { id: 103, title: '撰写报告', completed: false },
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
      { id: 401, title: 'API文档', completed: false },
      { id: 402, title: '用户手册', completed: false },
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
  {
    id: 6,
    title: '紧急客户需求',
    completed: false,
    starred: true,
    dueDate: '2026-01-05',
    subtasks: [],
    listId: 3
  },
  {
    id: 7,
    title: '季度总结',
    completed: false,
    starred: false,
    dueDate: '2026-01-15',
    subtasks: [],
    listId: 3
  },
];

const App = () => {
  // 默认暗黑模式
  const [isDark, setIsDark] = useState(true);
  const [lists] = useState(SAMPLE_LISTS);
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [selectedListIds, setSelectedListIds] = useState([1]); // 多选列表ID数组
  const [viewMode, setViewMode] = useState('all'); // 视图模式: 'all', 'starred', 或 'custom'
  const [draggedListId, setDraggedListId] = useState(null); // 正在拖拽的列表ID
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [activeMenu, setActiveMenu] = useState({
    taskId: null,
    position: { x: 0, y: 0 },
    listId: null
  }); // 全局菜单状态
  const [expandedAddTask, setExpandedAddTask] = useState({});
  const [newTaskTitles, setNewTaskTitles] = useState({});
  const [expandedCompleted, setExpandedCompleted] = useState({}); // 每个列表的已完成任务展开状态
  const [focusedTaskId, setFocusedTaskId] = useState(null); // 单一焦点任务ID（手风琴式展开）
  const [editingTaskDetails, setEditingTaskDetails] = useState({}); // 正在编辑的任务详情
  const [showDetailsEditor, setShowDetailsEditor] = useState({}); // 显示详细信息编辑器
  const [datePickerTaskId, setDatePickerTaskId] = useState(null); // 日期选择器关联的任务ID
  const [currentMonth, setCurrentMonth] = useState(new Date()); // 当前显示的月份

  const menuRef = useRef(null);
  const dateRef = useRef(null);

  useEffect(() => {
    const isDesktop = window.innerWidth >= 768;
    setLeftSidebarOpen(isDesktop);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // 关闭主菜单
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }

      // 关闭日期选择器
      if (showDatePicker) {
        const datePicker = document.querySelector('.date-picker-modal');
        if (datePicker && !datePicker.contains(event.target)) {
          setShowDatePicker(false);
          setDatePickerTaskId(null);
        }
      }

      // 关闭任务上下文菜单
      if (activeMenu.taskId !== null) {
        const taskMenus = document.querySelectorAll('.more-button');
        let clickedOutside = true;
        taskMenus.forEach(menu => {
          if (menu.contains(event.target)) {
            clickedOutside = false;
          }
        });
        const dropdowns = document.querySelectorAll('.task-context-menu');
        dropdowns.forEach(dropdown => {
          if (dropdown.contains(event.target)) {
            clickedOutside = false;
          }
        });
        if (clickedOutside) {
          setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenu.taskId, showDatePicker]);

  // 键盘事件：按 Esc 键关闭焦点任务
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && focusedTaskId !== null) {
        setFocusedTaskId(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focusedTaskId]);

  const toggleTheme = () => setIsDark(!isDark);

  const colors = isDark ? {
    background: '#1E1F20',
    secondary: '#252628',
    text: '#E3E3E3',
    accent: '#A8C7FA',
    accentBg: 'rgba(168, 199, 250, 0.15)',
    border: '#3D3E40',
    hover: '#3D3E40',
    inputBg: '#2D2E30',
    subtleText: '#9AA0A6',
    // Google-specific colors
    googleBlue: '#8AB4F8',
    googleRed: '#F28B82'
  } : {
    background: '#FFFFFF',
    secondary: '#F8F9FA',
    text: '#202124',
    accent: '#1A73E8',
    accentBg: 'rgba(26, 115, 232, 0.1)',
    border: '#E0E0E0',
    hover: '#F1F3F4',
    inputBg: '#FFFFFF',
    subtleText: '#5F6368',
    // Google-specific colors
    googleBlue: '#8AB4F8',
    googleRed: '#F28B82'
  };

  // Helper function to determine date chip styles based on overdue status
  const getDateStyles = (dateString) => {
    if (!dateString) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskDate = new Date(dateString);
    taskDate.setHours(0, 0, 0, 0);

    const isOverdue = taskDate < today;

    if (isOverdue) {
      return {
        color: colors.googleRed,
        borderColor: `${colors.googleRed}80`,
        backgroundColor: `${colors.googleRed}1A`
      };
    } else {
      return {
        color: colors.googleBlue,
        borderColor: `${colors.googleBlue}80`,
        backgroundColor: 'transparent'
      };
    }
  };

  const handleTaskClick = (taskId) => {
    // 手风琴式展开：点击任务时，如果已聚焦则关闭，否则聚焦该任务
    setFocusedTaskId(prev => (prev === taskId ? null : taskId));
    // 初始化编辑状态（如果尚未初始化）
    const task = tasks.find(t => t.id === taskId);
    if (task && !editingTaskDetails[taskId]) {
      setEditingTaskDetails(prev => ({
        ...prev,
        [taskId]: {
          title: task.title,
          details: task.details || ''
        }
      }));
    }
  };

  const handleTaskDetailChange = (taskId, field, value) => {
    setEditingTaskDetails(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        [field]: value
      }
    }));
    // 实时更新任务数据
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, [field]: value }
        : task
    ));
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setExpandedTasks(prev => {
      const newState = { ...prev };
      delete newState[taskId];
      return newState;
    });
  };

  const handleToggleTask = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, completed: !task.completed }
        : task
    ));
  };

  const handleToggleSubtask = (taskId, subtaskId) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          subtasks: task.subtasks.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          )
        };
      }
      return task;
    }));
  };

  const handleStarToggle = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, starred: !task.starred }
        : task
    ));
  };

  const handleToggleList = (listId) => {
    setSelectedListIds(prev => {
      if (prev.includes(listId)) {
        return prev.length > 1 ? prev.filter(id => id !== listId) : prev;
      } else {
        return [...prev, listId];
      }
    });
  };

  const handleSelectAllLists = () => {
    if (selectedListIds.length === lists.length) {
      setSelectedListIds([1]);
    } else {
      setSelectedListIds(lists.map(l => l.id));
    }
  };

  // 视图模式切换处理
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    // 切换到智能视图时，清空列表选择
    if (mode !== 'custom') {
      // 可以在这里添加特定逻辑
    }
  };

  // 列拖放事件处理
  const handleDragStart = (e, listId) => {
    setDraggedListId(listId);
    e.dataTransfer.effectAllowed = 'move';
    // 延迟添加透明度，避免拖拽图像也变透明
    setTimeout(() => {
      e.target.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedListId(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // 允许放置
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetListId) => {
    e.preventDefault();

    if (draggedListId === null || draggedListId === targetListId) {
      return;
    }

    // 重新排序 selectedListIds
    setSelectedListIds(prev => {
      const newOrder = [...prev];
      const draggedIndex = newOrder.indexOf(draggedListId);
      const targetIndex = newOrder.indexOf(targetListId);

      // 移除拖拽的元素
      newOrder.splice(draggedIndex, 1);
      // 插入到目标位置
      newOrder.splice(targetIndex, 0, draggedListId);

      return newOrder;
    });

    setDraggedListId(null);
  };

  const handleAddTask = (listId) => {
    const title = newTaskTitles[listId];
    if (title && title.trim()) {
      const newTask = {
        id: Date.now(),
        title: title.trim(),
        completed: false,
        starred: false,
        dueDate: '',
        subtasks: [],
        listId: listId
      };
      setTasks([...tasks, newTask]);
      setNewTaskTitles({ ...newTaskTitles, [listId]: '' });
      setExpandedAddTask({ ...expandedAddTask, [listId]: false });
    }
  };

  // Task Item Component with In-Place Focus
  const TaskItem = ({ task, onToggle, onStarToggle, onToggleSubtask, showSubtasks = true, isSubtask = false, depth = 0, isFocused = false }) => {
    const hasSubtasks = task.subtasks && task.subtasks.length > 0;
    const editingDetails = editingTaskDetails[task.id] || { title: task.title, details: task.details || '' };
    const showDetails = showDetailsEditor[task.id] || false;

    // 子任务使用缩进
    const indentStyle = isSubtask ? { marginLeft: `${42 * depth}px` } : {};

    return (
      <div style={{ marginBottom: '0' }}>
        <>
        {/* Main Task Container - Google Material 3 Highlight Layer */}
        <div
          className="task-item"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0',
            cursor: 'pointer',
            position: 'relative',
            // Highlight Layer (Focused State) - Floating Surface Design
            backgroundColor: isFocused ? '#444746' : 'transparent',
            // 添加阴影和提升效果（仅聚焦时）
            boxShadow: isFocused ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.15)' : 'none',
            borderRadius: isFocused ? '6px' : '0', // 小圆角，不是气泡
            zIndex: isFocused ? 10 : 0,
            // 最小水平边距，实现几乎全宽
            padding: isFocused ? '8px 4px' : '0',
            margin: isFocused ? '0 4px' : '0',
            transition: 'all 0.2s ease',
            ...indentStyle
          }}
          onMouseEnter={(e) => {
            if (!isFocused) {
              e.currentTarget.style.backgroundColor = '#2B2D30';
            }
            const dragHandle = e.currentTarget.querySelector('.drag-handle');
            if (dragHandle) dragHandle.style.opacity = '1';
            const moreButton = e.currentTarget.querySelector('.more-button');
            if (moreButton) moreButton.style.opacity = '1';
          }}
          onMouseLeave={(e) => {
            if (!isFocused) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
            const dragHandle = e.currentTarget.querySelector('.drag-handle');
            if (dragHandle) dragHandle.style.opacity = '0';
            const moreButton = e.currentTarget.querySelector('.more-button');
            if (moreButton && activeMenu.taskId !== task.id) moreButton.style.opacity = '0';
          }}
        >
          {/* Task Row Container */}
          <div style={{
            display: 'flex',
            alignItems: isFocused ? 'flex-start' : 'center',
            gap: '12px',
            // 统一的 padding，聚焦时保持边缘到边缘
            padding: isFocused ? '4px 12px' : '4px 12px'
          }}>
          {/* Drag Handle */}
          <div className="drag-handle" style={{ opacity: 0, transition: 'opacity 0.2s', cursor: 'grab', flexShrink: 0, paddingTop: isFocused ? '2px' : '0' }}>
            <GripVertical size={isSubtask ? 14 : 16} color={colors.subtleText} />
          </div>

          {/* Checkbox */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onToggle(task.id);
            }}
            style={{ flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', paddingTop: isFocused ? '2px' : '0' }}
          >
            <div style={{
              width: isSubtask ? '16px' : '18px',
              height: isSubtask ? '16px' : '18px',
              borderRadius: '50%',
              border: `2px solid ${task.completed ? colors.accent : colors.border}`,
              backgroundColor: task.completed ? colors.accent : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}>
              {task.completed && <Check size={isSubtask ? 10 : 12} color="#FFFFFF" />}
            </div>
          </div>

          {/* Task Content Area */}
          <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
            {/* ROW 1: Title Display */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (!isFocused) {
                  handleTaskClick(task.id);
                }
              }}
            >
              {/* Title - Editable when focused */}
              {isFocused ? (
                <input
                  type="text"
                  value={editingDetails.title}
                  onChange={(e) => handleTaskDetailChange(task.id, 'title', e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => {
                    // Auto-save on blur
                    if (editingDetails.title !== task.title) {
                      setTasks(tasks.map(t =>
                        t.id === task.id ? { ...t, title: editingDetails.title } : t
                      ));
                    }
                  }}
                  className="task-title-input"
                  style={{
                    width: '100%',
                    fontSize: isSubtask ? '14px' : '15px',
                    fontWeight: 400,
                    backgroundColor: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: colors.text,
                    padding: '0',
                    lineHeight: '20px',
                    // Google Tasks 蓝色选中高亮
                    selectionBackgroundColor: '#8AB4F8',
                    selectionColor: '#1E1F20'
                  }}
                  autoFocus
                />
              ) : (
                <div style={{
                  fontWeight: 400,
                  fontSize: isSubtask ? '14px' : '15px',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  color: task.completed ? colors.subtleText : colors.text,
                  lineHeight: '20px'
                }}>
                  {task.title}
                </div>
              )}

              {/* Non-focused metadata (show below title when not focused) */}
              {!isFocused && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '0px', flexWrap: 'wrap' }}>
                  {task.dueDate && (() => {
                    const dateStyles = getDateStyles(task.dueDate);
                    return (
                      <span style={{
                        fontSize: '12px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        border: `1px solid ${dateStyles.borderColor}`,
                        backgroundColor: dateStyles.backgroundColor,
                        color: dateStyles.color,
                        fontWeight: 500
                      }}>
                        <Calendar size={11} />
                        {task.dueDate}
                        {task.dueTime && ` ${task.dueTime}`}
                      </span>
                    );
                  })()}
                  {task.details && !showDetails && (
                    <span style={{ fontSize: '12px', color: colors.subtleText }}>有详情</span>
                  )}
                  {hasSubtasks && (
                    <span style={{ fontSize: '12px', color: colors.subtleText }}>
                      {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} 子任务
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* ROW 2: Edit Controls (ONLY visible when focused) */}
            {isFocused && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                marginTop: '4px',
                marginLeft: '0'
              }}>
                {/* Details Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDetailsEditor({ ...showDetailsEditor, [task.id]: !showDetails });
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: colors.subtleText,
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <AlignLeft size={14} />
                  <span>详细信息</span>
                </button>

                {/* Quick Date Chips */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Set to today
                    const today = new Date();
                    const dateStr = today.toISOString().split('T')[0];
                    setTasks(tasks.map(t =>
                      t.id === task.id ? { ...t, dueDate: dateStr } : t
                    ));
                  }}
                  style={{
                    padding: '2px 10px',
                    borderRadius: '12px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: 'transparent',
                    color: colors.text,
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 500
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  今天
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Set to tomorrow
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    const dateStr = tomorrow.toISOString().split('T')[0];
                    setTasks(tasks.map(t =>
                      t.id === task.id ? { ...t, dueDate: dateStr } : t
                    ));
                  }}
                  style={{
                    padding: '2px 10px',
                    borderRadius: '12px',
                    border: `1px solid ${colors.border}`,
                    backgroundColor: 'transparent',
                    color: colors.text,
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 500
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  明天
                </button>

                {/* Calendar Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDatePickerTaskId(task.id);
                    setShowDatePicker(true);
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: colors.subtleText,
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Calendar size={14} />
                </button>
              </div>
            )}

            {/* ROW 3: Details Textarea (ONLY visible if "Details" clicked) */}
            {isFocused && showDetails && (
              <div style={{ marginTop: '8px' }}>
                <textarea
                  value={editingDetails.details}
                  onChange={(e) => handleTaskDetailChange(task.id, 'details', e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => {
                    // Auto-save on blur
                    if (editingDetails.details !== (task.details || '')) {
                      setTasks(tasks.map(t =>
                        t.id === task.id ? { ...t, details: editingDetails.details } : t
                      ));
                    }
                  }}
                  style={{
                    width: '100%',
                    backgroundColor: 'transparent',
                    border: `1px solid ${colors.border}`,
                    borderRadius: '4px',
                    outline: 'none',
                    resize: 'none',
                    color: colors.text,
                    padding: '8px',
                    minHeight: '60px',
                    fontSize: '14px',
                    lineHeight: '20px',
                    fontFamily: 'inherit'
                  }}
                  placeholder="添加详细信息..."
                />
              </div>
            )}
          </div>

          {/* Actions - Only for main tasks */}
          {!isSubtask && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStarToggle(task.id);
                }}
                style={{
                  flexShrink: 0,
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  padding: '6px',
                  opacity: task.starred || isFocused ? 1 : 0,
                  transition: 'opacity 0.2s',
                  borderRadius: '50%'
                }}
                className="star-button"
                onMouseEnter={(e) => {
                  if (!task.starred) {
                    e.currentTarget.style.opacity = '0.5';
                  }
                  e.currentTarget.style.backgroundColor = colors.hover;
                }}
                onMouseLeave={(e) => {
                  if (!task.starred) {
                    e.currentTarget.style.opacity = '0';
                  }
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Star size={18} color={colors.accent} fill={task.starred ? colors.accent : 'none'} />
              </button>

              {/* Three dots menu */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setActiveMenu({
                      taskId: task.id,
                      position: {
                        x: rect.right - 200, // 向左偏移，使菜单右侧对齐按钮右侧
                        y: rect.bottom + 4
                      },
                      listId: task.listId
                    });
                  }}
                  style={{
                    flexShrink: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '6px',
                    opacity: activeMenu.taskId === task.id || isFocused ? 1 : 0,
                    transition: 'opacity 0.2s',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  className="more-button"
                  onMouseEnter={(e) => {
                    if (activeMenu.taskId !== task.id && !isFocused) {
                      e.currentTarget.style.opacity = '0.6';
                    }
                    e.currentTarget.style.backgroundColor = colors.hover;
                  }}
                  onMouseLeave={(e) => {
                    if (activeMenu.taskId !== task.id && !isFocused) {
                      e.currentTarget.style.opacity = '0';
                    }
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <MoreVertical size={18} color={colors.text} />
                </button>
              </div>
            </div>
          )}
          </div>
        </div>

      {/* Subtasks - Rendered outside focus container */}
      {showSubtasks && hasSubtasks && (
        <div>
          {task.subtasks.map((subtask) => (
            <TaskItem
              key={subtask.id}
              task={subtask}
              onToggle={onToggleSubtask}
              onStarToggle={() => {}}
              onToggleSubtask={() => {}}
              showSubtasks={false}
              isSubtask={true}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
        </>
      </div>
    );
  };

  // List Card Component
  const ListCard = ({ list, index }) => {
    const listTasks = tasks.filter(t => t.listId === list.id);
    const activeTasks = listTasks.filter(t => !t.completed);
    const completedTasks = listTasks.filter(t => t.completed);
    const isExpanded = expandedAddTask[list.id];
    const newTaskTitle = newTaskTitles[list.id] || '';
    const isCompletedExpanded = expandedCompleted[list.id] || false; // 已完成任务的展开状态
    const isDragging = draggedListId === list.id;

    return (
      <div
        draggable
        onDragStart={(e) => handleDragStart(e, list.id)}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, list.id)}
        style={{
          backgroundColor: colors.secondary,
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 'calc(100vh - 140px)',
          opacity: isDragging ? 0.5 : 1,
          transition: 'opacity 0.2s',
          cursor: isDragging ? 'grabbing' : 'default'
        }}
      >
        {/* Drag Handle - Pill-shaped bar at top center */}
        <div
          style={{
            width: '32px',
            height: '4px',
            backgroundColor: '#444746',
            borderRadius: '2px',
            margin: '12px auto 8px',
            cursor: 'grab',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5D5E60'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#444746'}
          title="拖拽重新排序"
        />

        {/* Card Header */}
        <div style={{ padding: '16px', borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <list.icon size={20} color={colors.text} />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: colors.text }}>
              {list.name}
            </h3>
          </div>
          <span style={{ fontSize: '13px', color: colors.subtleText }}>{listTasks.length}</span>
        </div>

        {/* Add Task Input */}
        <div style={{ padding: '8px 12px' }}> {/* 紧凑模式：减少上下padding */}
          {!isExpanded ? (
            <div
              onClick={() => setExpandedAddTask({ ...expandedAddTask, [list.id]: true })}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '6px 12px', // 紧凑模式：减少padding
                borderRadius: '8px',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'text',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.googleBlue}1A`}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <PlusCircle size={22} color={colors.googleBlue} style={{ flexShrink: 0 }} />
              <span style={{ color: colors.googleBlue, fontSize: '15px', fontWeight: 500 }}>添加任务</span>
            </div>
          ) : (
            <div style={{ backgroundColor: colors.inputBg, borderRadius: '8px', padding: '12px', border: `1px solid ${colors.accent}` }}>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitles({ ...newTaskTitles, [list.id]: e.target.value })}
                placeholder="任务标题"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTaskTitle.trim()) {
                    handleAddTask(list.id);
                  }
                  if (e.key === 'Escape') {
                    setExpandedAddTask({ ...expandedAddTask, [list.id]: false });
                    setNewTaskTitles({ ...newTaskTitles, [list.id]: '' });
                  }
                }}
                style={{
                  width: '100%',
                  padding: '8px 0',
                  borderRadius: '0',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: colors.text,
                  fontSize: '15px',
                  outline: 'none'
                }}
                autoFocus
              />

              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button
                  onClick={() => {
                    if (newTaskTitle.trim()) {
                      handleAddTask(list.id);
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: colors.accent,
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  添加
                </button>
                <button
                  onClick={() => {
                    setExpandedAddTask({ ...expandedAddTask, [list.id]: false });
                    setNewTaskTitles({ ...newTaskTitles, [list.id]: '' });
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: colors.text,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Task List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 8px' }}> {/* 移除左右 padding，实现边缘到边缘 */}
          {activeTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onStarToggle={handleStarToggle}
              onToggleSubtask={handleToggleSubtask}
              isFocused={focusedTaskId === task.id}
              showSubtasks={true}
            />
          ))}

          {completedTasks.length > 0 && (
            <>
              {/* 可折叠的已完成任务头部 */}
              <button
                onClick={() => setExpandedCompleted({
                  ...expandedCompleted,
                  [list.id]: !isCompletedExpanded
                })}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 12px', // 紧凑模式：减少padding
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: colors.subtleText,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                  borderRadius: '4px',
                  fontSize: '13px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.hover}`}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                {isCompletedExpanded ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
                <span style={{ fontWeight: 500 }}>
                  已完成 ({completedTasks.length})
                </span>
              </button>

              {/* 可折叠的已完成任务内容 */}
              {isCompletedExpanded && completedTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onStarToggle={handleStarToggle}
                  onToggleSubtask={handleToggleSubtask}
                  isFocused={focusedTaskId === task.id}
                  showSubtasks={false} // 已完成任务不显示子任务
                />
              ))}
            </>
          )}

          {listTasks.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: colors.subtleText }}>
              暂无任务
            </div>
          )}
        </div>
      </div>
    );
  };

  // 日期选择器组件
  const DatePicker = ({ taskId, onClose }) => {
    const today = new Date();
    const selectedDate = tasks.find(t => t.id === taskId)?.dueDate;

    const getDaysInMonth = (date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const daysInMonth = lastDay.getDate();
      const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

      const calendar = [];

      // 填充月初空白
      for (let i = 0; i < startingDayOfWeek; i++) {
        calendar.push(null);
      }

      // 填充日期
      for (let day = 1; day <= daysInMonth; day++) {
        calendar.push(day);
      }

      return calendar;
    };

    const handleDateSelect = (day) => {
      const year = currentMonth.getFullYear();
      const month = String(currentMonth.getMonth() + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateStr = `${year}-${month}-${dayStr}`;

      setTasks(tasks.map(task =>
        task.id === taskId ? { ...task, dueDate: dateStr } : task
      ));
      onClose();
    };

    const handlePrevMonth = () => {
      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
    };

    const handleNextMonth = () => {
      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
    };

    const calendarDays = getDaysInMonth(currentMonth);

    return (
      <div
        className="date-picker-modal"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#303134',
          borderRadius: '12px',
          padding: '16px',
          width: '320px',
          zIndex: 1000,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部：月份导航 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <button
            onClick={handlePrevMonth}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: colors.text,
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <ChevronLeft size={20} />
          </button>

          <span style={{ fontSize: '15px', fontWeight: 500, color: colors.text }}>
            {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
          </span>

          <button
            onClick={handleNextMonth}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: colors.text,
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <ChevronRightIcon size={20} />
          </button>
        </div>

        {/* 星期行 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
          {['一', '二', '三', '四', '五', '六', '日'].map((day, i) => (
            <div key={i} style={{
              textAlign: 'center',
              fontSize: '12px',
              padding: '8px 0',
              color: colors.subtleText,
              fontWeight: 500
            }}>
              {day}
            </div>
          ))}
        </div>

        {/* 日期网格 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
          {calendarDays.map((day, i) => {
            if (!day) {
              return <div key={i} style={{ padding: '8px 0' }} />;
            }

            const isToday = (
              day === today.getDate() &&
              currentMonth.getMonth() === today.getMonth() &&
              currentMonth.getFullYear() === today.getFullYear()
            );

            const isSelected = selectedDate === `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            return (
              <button
                key={i}
                onClick={() => handleDateSelect(day)}
                style={{
                  padding: '8px 0',
                  border: 'none',
                  backgroundColor: isSelected ? '#8AB4F8' : 'transparent',
                  color: isToday && !isSelected ? '#8AB4F8' : colors.text,
                  cursor: 'pointer',
                  borderRadius: '50%',
                  fontSize: '14px',
                  fontWeight: isSelected ? 500 : 400,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => !isSelected && (e.currentTarget.style.backgroundColor = colors.hover)}
                onMouseLeave={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* 底部按钮 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: `1px solid ${colors.border}` }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              borderRadius: '4px',
              border: 'none',
              backgroundColor: 'transparent',
              color: colors.text,
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            取消
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              borderRadius: '4px',
              border: 'none',
              backgroundColor: '#8AB4F8',
              color: '#303134',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            完成
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.background, color: colors.text, fontFamily: '"Google Sans", "Roboto", Arial, sans-serif' }}>
      {/* Header */}
      <header style={{ borderBottom: `1px solid ${colors.border}`, backgroundColor: colors.background }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!leftSidebarOpen && (
              <button
                onClick={() => setLeftSidebarOpen(true)}
                style={{ backgroundColor: 'transparent', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Menu size={20} color={colors.text} />
              </button>
            )}
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 500, color: colors.text }}>任务</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div ref={dateRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                style={{ backgroundColor: 'transparent', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Calendar size={20} color={colors.text} />
              </button>

              {showDatePicker && (
                <div style={{ position: 'absolute', right: 0, top: '48px', width: '320px', backgroundColor: colors.secondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100 }}>
                  <div style={{ fontWeight: 500, marginBottom: '12px', fontSize: '14px', color: colors.text }}>选择日期</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
                    {['日', '一', '二', '三', '四', '五', '六'].map((day, i) => (
                      <div key={i} style={{ textAlign: 'center', fontSize: '12px', padding: '8px 0', opacity: 0.6, color: colors.text }}>{day}</div>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                    {Array.from({ length: 31 }, (_, i) => {
                      const day = i + 1;
                      const isSelected = day === 10;
                      return (
                        <button
                          key={i}
                          onClick={() => setShowDatePicker(false)}
                          style={{
                            padding: '8px 0',
                            border: 'none',
                            backgroundColor: isSelected ? colors.accent : 'transparent',
                            color: isSelected ? '#FFFFFF' : colors.text,
                            cursor: 'pointer',
                            borderRadius: '4px',
                            fontSize: '14px'
                          }}
                          onMouseEnter={(e) => !isSelected && (e.target.style.backgroundColor = colors.hover)}
                          onMouseLeave={(e) => !isSelected && (e.target.style.backgroundColor = 'transparent')}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleTheme}
              style={{ backgroundColor: 'transparent', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              {isDark ? <Sun size={20} color={colors.text} /> : <Moon size={20} color={colors.text} />}
            </button>

            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                style={{ backgroundColor: 'transparent', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <MoreVertical size={20} color={colors.text} />
              </button>

              {showMenu && (
                <div style={{ position: 'absolute', right: 0, top: '48px', width: '200px', backgroundColor: colors.secondary, border: `1px solid ${colors.border}`, borderRadius: '8px', padding: '8px 0', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 100 }}>
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', fontSize: '14px' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                    <FileText size={18} color={colors.text} />
                    <span>导出为Markdown</span>
                  </button>
                  <button style={{ width: '100%', padding: '12px 16px', border: 'none', backgroundColor: 'transparent', color: colors.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', fontSize: '14px' }} onMouseEnter={(e) => e.target.style.backgroundColor = colors.hover} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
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
            <aside style={{ position: 'fixed', left: 0, top: 0, height: '100%', zIndex: 50, width: '280px', backgroundColor: colors.background, borderRight: `1px solid ${colors.border}`, transform: leftSidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform 0.3s ease' }} className="md:!relative md:!translate-x-0">
              <div style={{ padding: '12px' }}>

                {/* Part A: Smart Views (Top) - Navigation Tabs */}
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '16px' }}>
                  {/* All Tasks */}
                  <button
                    onClick={() => handleViewModeChange('all')}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 12px',
                      borderRadius: '20px',
                      border: 'none',
                      // 蓝色药丸背景 (激活状态)
                      backgroundColor: viewMode === 'all' ? '#004A77' : 'transparent',
                      color: viewMode === 'all' ? '#C2E7FF' : colors.text,
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => viewMode !== 'all' && (e.currentTarget.style.backgroundColor = colors.hover)}
                    onMouseLeave={(e) => viewMode !== 'all' && (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* CheckCircle2 icon - no checkbox */}
                    <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1, textAlign: 'left', fontWeight: 500, fontSize: '15px' }}>所有任务</span>
                    <span style={{ fontSize: '13px', opacity: viewMode === 'all' ? 1 : 0.6 }}>{tasks.length}</span>
                  </button>

                  {/* Starred */}
                  <button
                    onClick={() => handleViewModeChange('starred')}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 12px',
                      borderRadius: '20px',
                      border: 'none',
                      // 蓝色药丸背景 (激活状态)
                      backgroundColor: viewMode === 'starred' ? '#004A77' : 'transparent',
                      color: viewMode === 'starred' ? '#C2E7FF' : colors.text,
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => viewMode !== 'starred' && (e.currentTarget.style.backgroundColor = colors.hover)}
                    onMouseLeave={(e) => viewMode !== 'starred' && (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Star icon - no checkbox */}
                    <Star size={20} style={{ flexShrink: 0 }} />
                    <span style={{ flex: 1, textAlign: 'left', fontWeight: 500, fontSize: '15px' }}>已加星标</span>
                    <span style={{ fontSize: '13px', opacity: viewMode === 'starred' ? 1 : 0.6 }}>{tasks.filter(t => t.starred).length}</span>
                  </button>
                </nav>

                {/* Part B: Custom Lists (Bottom) - Multi-select Filters */}
                <div>
                  {/* Collapsible Header */}
                  <h2 style={{ fontSize: '12px', fontWeight: 500, marginBottom: '12px', padding: '0 12px', opacity: 0.6, color: colors.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>任务列表</h2>

                  <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {lists.map((list) => {
                      const Icon = list.icon;
                      const isSelected = selectedListIds.includes(list.id);

                      return (
                        <button
                          key={list.id}
                          onClick={() => handleToggleList(list.id)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '8px 12px',
                            borderRadius: '20px',
                            border: 'none',
                            // 无背景药丸，只有选中时的轻微背景
                            backgroundColor: isSelected ? colors.accentBg : 'transparent',
                            color: isSelected ? colors.accent : colors.text,
                            cursor: 'pointer',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => !isSelected && (e.currentTarget.style.backgroundColor = colors.hover)}
                          onMouseLeave={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          {/* Checkbox for multi-select */}
                          <div style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '4px',
                            border: `2px solid ${isSelected ? colors.accent : colors.border}`,
                            backgroundColor: isSelected ? colors.accent : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {isSelected && <Check size={12} color="#FFFFFF" />}
                          </div>
                          <Icon size={20} style={{ flexShrink: 0 }} />
                          <span style={{ flex: 1, textAlign: 'left', fontWeight: 500, fontSize: '15px' }}>{list.name}</span>
                          {list.count > 0 && (
                            <span style={{ fontSize: '13px', opacity: 0.6 }}>{list.count}</span>
                          )}
                        </button>
                      );
                    })}
                  </nav>

                  {/* New List Button */}
                  <button
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 12px',
                      borderRadius: '20px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: colors.text,
                      cursor: 'pointer',
                      marginTop: '8px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Plus size={20} />
                    <span style={{ fontWeight: 500, fontSize: '15px' }}>新建列表</span>
                  </button>
                </div>
              </div>
            </aside>
          </>
        )}

        {/* Main Content - Dynamic Grid Layout */}
        <main style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          display: 'grid',
          // 动态网格列数逻辑
          gridTemplateColumns: (() => {
            const activeCount = selectedListIds.length;
            if (activeCount === 1) {
              return 'minmax(0, 896px)'; // 单列：最大宽度896px (max-w-4xl ≈ 56rem = 896px)
            } else if (activeCount === 2) {
              return 'repeat(2, 1fr)'; // 2列
            } else if (activeCount === 3) {
              return 'repeat(3, 1fr)'; // 3列
            } else {
              return 'repeat(4, 1fr)'; // 4列或更多
            }
          })(),
          gap: '20px',
          alignContent: 'start',
          // 单列时居中
          justifyItems: selectedListIds.length === 1 ? 'center' : 'stretch',
          // 单列时添加自动边距实现居中
          ...(selectedListIds.length === 1 ? {
            marginLeft: 'auto',
            marginRight: 'auto',
            width: '100%'
          } : {})
        }}>
          {lists.filter(list => selectedListIds.includes(list.id)).map((list, index) => (
            <ListCard key={list.id} list={list} index={index} />
          ))}
        </main>

        {/* 日期选择器模态框 */}
        {showDatePicker && datePickerTaskId && (
          <DatePicker
            taskId={datePickerTaskId}
            onClose={() => {
              setShowDatePicker(false);
              setDatePickerTaskId(null);
            }}
          />
        )}
      </div>

      {/* Global Context Menu Overlay - Fixed Positioning */}
      {activeMenu.taskId !== null && (() => {
        const currentTask = tasks.find(t => t.id === activeMenu.taskId);
        if (!currentTask) return null;

        return (
          <div
            className="task-context-menu"
            style={{
              position: 'fixed',
              left: `${activeMenu.position.x}px`,
              top: `${activeMenu.position.y}px`,
              width: '256px',
              backgroundColor: '#303134',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
              zIndex: 9999
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 添加截止时间 */}
            <button
              style={{
                width: '100%',
                padding: '10px 14px',
                border: 'none',
                backgroundColor: 'transparent',
                color: colors.text,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onClick={() => {
                setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
                setDatePickerTaskId(activeMenu.taskId);
                setShowDatePicker(true);
              }}
            >
              <Clock size={18} color={colors.text} />
              <span>添加截止时间</span>
            </button>

            {/* 添加子任务 */}
            <button
              style={{
                width: '100%',
                padding: '10px 14px',
                border: 'none',
                backgroundColor: 'transparent',
                color: colors.text,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onClick={() => {
                setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
                // TODO: Add subtask creation logic
              }}
            >
              <List size={18} color={colors.text} />
              <span>添加子任务</span>
            </button>

            {/* 删除 */}
            <button
              style={{
                width: '100%',
                padding: '10px 14px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#D93025',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onClick={() => {
                setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
                handleDeleteTask(activeMenu.taskId);
              }}
            >
              <Trash2 size={18} color="#D93025" />
              <span>删除</span>
            </button>

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: colors.border, margin: '6px 14px' }}></div>

            {/* List Switcher */}
            {lists.map((list) => {
              const Icon = list.icon;
              const isActive = activeMenu.listId === list.id;
              return (
                <button
                  key={list.id}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    border: 'none',
                    backgroundColor: isActive ? colors.hover : 'transparent',
                    color: colors.text,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    textAlign: 'left',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => !isActive && (e.currentTarget.style.backgroundColor = colors.hover)}
                  onMouseLeave={(e) => !isActive && (e.currentTarget.style.backgroundColor = 'transparent')}
                  onClick={() => {
                    setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
                    handleMoveTaskToList(activeMenu.taskId, list.id);
                  }}
                >
                  <Icon size={18} color={colors.text} />
                  <span style={{ flex: 1 }}>{list.name}</span>
                  {isActive && <Check size={18} color={colors.accent} />}
                </button>
              );
            })}

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: colors.border, margin: '6px 14px' }}></div>

            {/* 新建任务列表 */}
            <button
              style={{
                width: '100%',
                padding: '10px 14px',
                border: 'none',
                backgroundColor: 'transparent',
                color: colors.text,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onClick={() => {
                setActiveMenu({ taskId: null, position: { x: 0, y: 0 }, listId: null });
              }}
            >
              <PlusSquare size={18} color={colors.text} />
              <span>新建任务列表</span>
            </button>
          </div>
        );
      })()}
    </div>
  );
};

// Google Tasks Clone - Pixel Perfect UI
export default App;

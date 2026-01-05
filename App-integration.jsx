/**
 * App.jsx - 集成 FastAPI 后端的关键修改部分
 * 这个文件展示了需要修改的关键部分
 */

import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  useLists,
  useTasks,
  useAllTasks,
  useStarredTasks,
  useCreateTask,
  useToggleTaskComplete,
  useToggleTaskStar,
  useDeleteTask,
  useUpdateTaskDetails
} from './hooks';
import { transformList, transformTask } from './api';

const App = () => {
  // ============== 使用 React Query Hooks 替换 useState ==============

  // 1. 获取列表数据
  const {
    data: lists = [],
    isLoading: listsLoading,
    error: listsError,
    refetch: refetchLists
  } = useLists();

  // 2. 根据 viewMode 获取任务数据
  const [viewMode, setViewMode] = useState('all'); // 'all', 'starred', 或 'custom'
  const [selectedListIds, setSelectedListIds] = useState([]); // 选中的列表 ID

  // 获取所有任务（"所有任务"视图）
  const {
    data: allTasksData = [],
    isLoading: allTasksLoading
  } = useAllTasks();

  // 获取星标任务（"已加星标"视图）
  const {
    data: starredTasksData = [],
    isLoading: starredTasksLoading
  } = useStarredTasks();

  // 获取自定义列表的任务
  const customListQueries = selectedListIds.map(listId => useTasks(listId));
  const customTasksData = customListQueries.flatMap(q => q.data || []);
  const customTasksLoading = customListQueries.some(q => q.isLoading);

  // 3. 根据视图模式决定使用哪个数据源
  const getDisplayTasks = () => {
    if (viewMode === 'all') {
      return allTasksData;
    } else if (viewMode === 'starred') {
      return starredTasksData;
    } else {
      return customTasksData;
    }
  };

  const displayTasks = getDisplayTasks();
  const isLoading = viewMode === 'custom' ? customTasksLoading :
                    viewMode === 'starred' ? starredTasksLoading :
                    allTasksLoading;

  // ============== Mutations（带乐观更新）=============

  const createTaskMutation = useCreateTask();
  const toggleCompleteMutation = useToggleTaskComplete();
  const toggleStarMutation = useToggleTaskStar();
  const deleteTaskMutation = useDeleteTask();
  const updateDetailsMutation = useUpdateTaskDetails();

  const queryClient = useQueryClient();

  // ============== 修改后的事件处理函数 ==============

  /**
   * 切换任务/子任务完成状态（带乐观更新）
   */
  const handleToggleSubtask = (taskId, subtaskId) => {
    const findTask = (tasks, id) => {
      for (const task of tasks) {
        if (task.id === id) return task;
        if (task.subtasks?.length > 0) {
          const found = findTask(task.subtasks, id);
          if (found) return found;
        }
      }
      return null;
    };

    const task = findTask(displayTasks, subtaskId || taskId);
    if (!task) return;

    toggleCompleteMutation.mutate({
      taskId: task.id,
      completed: !task.completed
    });
  };

  /**
   * 切换任务星标（带乐观更新）
   */
  const handleStarToggle = (taskId) => {
    const findTask = (tasks, id) => {
      for (const task of tasks) {
        if (task.id === id) return task;
        if (task.subtasks?.length > 0) {
          const found = findTask(task.subtasks, id);
          if (found) return found;
        }
      }
      return null;
    };

    const task = findTask(displayTasks, taskId);
    if (!task) return;

    toggleStarMutation.mutate({
      taskId: task.id,
      starred: !task.starred
    });
  };

  /**
   * 创建新任务（带乐观更新）
   */
  const handleAddTask = (listId) => {
    const title = newTaskTitles[listId];
    if (!title?.trim()) return;

    createTaskMutation.mutate({
      title: title.trim(),
      listId: listId,
      completed: false,
      starred: false,
      details: '',
      position: 0,
    });

    // 清空输入框
    setNewTaskTitles(prev => ({ ...prev, [listId]: '' }));
  };

  /**
   * 更新任务详情（标题、描述）
   */
  const handleTaskDetailChange = (taskId, field, value) => {
    setEditingTaskDetails(prev => ({
      ...prev,
      [taskId]: {
        ...prev[taskId],
        [field]: value
      }
    }));
  };

  const handleTaskDetailBlur = (taskId) => {
    const details = editingTaskDetails[taskId];
    if (!details) return;

    // 立即更新 UI（乐观更新）
    updateDetailsMutation.mutate({
      taskId: taskId,
      title: details.title,
      details: details.details
    });
  };

  /**
   * 删除任务（带乐观更新）
   */
  const handleDeleteTask = (taskId) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      deleteTaskMutation.mutate(taskId);
    }
  };

  /**
   * 视图模式切换
   */
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    if (mode !== 'custom') {
      setSelectedListIds([]);
    }
  };

  /**
   * 切换列表选择状态
   */
  const handleToggleList = (listId) => {
    setSelectedListIds(prev => {
      if (prev.includes(listId)) {
        return prev.filter(id => id !== listId);
      } else {
        return [...prev, listId];
      }
    });
    setViewMode('custom');
  };

  // ============== 加载状态和错误处理 ==============

  if (listsLoading) {
    return <div className="flex items-center justify-center h-screen text-white">加载列表中...</div>;
  }

  if (listsError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white">
        <div className="text-red-500 mb-4">加载失败: {listsError.message}</div>
        <button
          onClick={() => refetchLists()}
          className="px-4 py-2 bg-blue-500 rounded hover:bg-blue-600"
        >
          重试
        </button>
      </div>
    );
  }

  // ============== 渲染部分 ==============

  return (
    <div>
      {/* 侧边栏 - 使用后端数据 */}
      <nav>
        {/* 智能视图 */}
        <button
          onClick={() => handleViewModeChange('all')}
          className={viewMode === 'all' ? 'active' : ''}
        >
          <CheckCircle2 size={20} />
          <span>所有任务</span>
          <span>{allTasksData.length}</span>
        </button>

        <button
          onClick={() => handleViewModeChange('starred')}
          className={viewMode === 'starred' ? 'active' : ''}
        >
          <Star size={20} />
          <span>已加星标</span>
          <span>{starredTasksData.length}</span>
        </button>

        {/* 自定义列表 */}
        <h2>任务列表</h2>
        {lists.filter(list => !list.isSmart).map(list => {
          const Icon = list.icon;
          const isSelected = selectedListIds.includes(list.id);

          return (
            <button
              key={list.id}
              onClick={() => handleToggleList(list.id)}
              className={isSelected ? 'selected' : ''}
            >
              {/* 复选框 */}
              <div className="checkbox">
                {isSelected && <Check size={12} />}
              </div>
              <Icon size={20} />
              <span>{list.name}</span>
              <span>{list.count}</span>
            </button>
          );
        })}
      </nav>

      {/* 主内容区域 - 使用后端数据 */}
      <main>
        {isLoading ? (
          <div>加载任务中...</div>
        ) : (
          <>
            {viewMode === 'all' && (
              <div>
                <h2>所有任务</h2>
                {displayTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => handleToggleSubtask(task.id)}
                    onStarToggle={() => handleStarToggle(task.id)}
                    onDelete={() => handleDeleteTask(task.id)}
                    onDetailChange={(field, value) => handleTaskDetailChange(task.id, field, value)}
                    onDetailBlur={() => handleTaskDetailBlur(task.id)}
                  />
                ))}
              </div>
            )}

            {viewMode === 'starred' && (
              <div>
                <h2>已加星标</h2>
                {displayTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={() => handleToggleSubtask(task.id)}
                    onStarToggle={() => handleStarToggle(task.id)}
                    onDelete={() => handleDeleteTask(task.id)}
                    onDetailChange={(field, value) => handleTaskDetailChange(task.id, field, value)}
                    onDetailBlur={() => handleTaskDetailBlur(task.id)}
                  />
                ))}
              </div>
            )}

            {viewMode === 'custom' && selectedListIds.map(listId => {
              const list = lists.find(l => l.id === listId);
              if (!list) return null;

              const listTasks = displayTasks.filter(t => t.listId === listId);

              return (
                <TaskListColumn
                  key={listId}
                  list={list}
                  tasks={listTasks}
                  onAddTask={() => handleAddTask(listId)}
                  isLoading={isLoading}
                />
              );
            })}
          </>
        )}
      </main>
    </div>
  );
};

export default App;

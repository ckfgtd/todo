/**
 * React Query Hooks 和 Mutations
 * 处理所有 API 调用和乐观更新
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchLists,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  transformTask,
  transformList
} from './api';

// ============== 列表 Hooks ==============

/**
 * 获取所有列表
 */
export const useLists = () => {
  return useQuery({
    queryKey: ['lists'],
    queryFn: async () => {
      const data = await fetchLists();
      return data.map(transformList);
    },
  });
};

// ============== 任务 Hooks ==============

/**
 * 获取指定列表的任务（包含子任务）
 */
export const useTasks = (listId) => {
  return useQuery({
    queryKey: ['tasks', listId],
    queryFn: async () => {
      const data = await fetchTasks(listId);
      return data.map(transformTask);
    },
    enabled: !!listId, // 只有当 listId 存在时才执行查询
  });
};

/**
 * 获取所有任务（跨列表）
 */
export const useAllTasks = () => {
  return useQuery({
    queryKey: ['tasks', 'all'],
    queryFn: async () => {
      const data = await fetchAllTasks();
      return data.map(transformTask);
    },
  });
};

/**
 * 获取星标任务
 */
export const useStarredTasks = () => {
  return useQuery({
    queryKey: ['tasks', 'starred'],
    queryFn: async () => {
      const data = await fetchStarredTasks();
      return data.map(transformTask);
    },
  });
};

// ============== 任务 Mutations（带乐观更新）=============

/**
 * 创建任务 Mutation
 */
export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskData) => {
      // 转换为后端格式
      const backendData = {
        title: taskData.title,
        list_id: taskData.listId,
        parent_id: taskData.parentId || null,
        content_md: taskData.details || '',
        is_starred: taskData.starred || false,
        status: taskData.completed ? 'completed' : 'pending',
        position: taskData.position || 0,
      };
      return await createTask(backendData);
    },
    onMutate: async (newTask) => {
      // 取消相关的查询
      await queryClient.cancelQueries({ queryKey: ['tasks', newTask.listId] });

      // 保存之前的快照
      const previousTasks = queryClient.getQueryData(['tasks', newTask.listId]);

      // 乐观更新：立即在 UI 上显示新任务
      const optimisticTask = {
        ...newTask,
        id: `temp-${Date.now()}`, // 临时 ID
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        subtasks: [],
      };

      queryClient.setQueryData(['tasks', newTask.listId], (old = []) => {
        return [...old, optimisticTask];
      });

      return { previousTasks, optimisticTask };
    },
    onSuccess: (result, variables) => {
      // 用服务器返回的数据更新
      queryClient.setQueryData(['tasks', variables.listId], (old = []) => {
        return old.map(task =>
          task.id === `temp-${variables.optimisticTask?.id || ''}` ? result : task
        );
      });
    },
    onError: (err, variables, context) => {
      // 出错时回滚
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks', variables.listId], context.previousTasks);
      }
    },
  });
};

/**
 * 更新任务 Mutation（支持乐观更新）
 */
export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, updates }) => {
      const backendData = {
        title: updates.title,
        content_md: updates.details,
        status: updates.completed !== undefined ? (updates.completed ? 'completed' : 'pending') : undefined,
        is_starred: updates.starred,
        position: updates.position,
      };
      // 移除 undefined 值
      Object.keys(backendData).forEach(key => {
        if (backendData[key] === undefined) delete backendData[key];
      });
      return await updateTask(taskId, backendData);
    },
    onMutate: async ({ taskId, updates }) => {
      // 获取任务所属的列表 ID
      const allQueries = queryClient.getQueryCache().getAll();
      let listId = null;

      for (const query of allQueries) {
        const tasks = query.state.data;
        if (Array.isArray(tasks) && tasks.some(t => t.id === taskId)) {
          const queryKey = query.queryKey;
          if (queryKey[0] === 'tasks' && queryKey[1] !== 'all' && queryKey[1] !== 'starred') {
            listId = queryKey[1];
            break;
          }
        }
      }

      if (!listId) return {};

      await queryClient.cancelQueries({ queryKey: ['tasks', listId] });
      const previousTasks = queryClient.getQueryData(['tasks', listId]);

      // 乐观更新
      queryClient.setQueryData(['tasks', listId], (old = []) => {
        const updateInTree = (tasks) => {
          return tasks.map(task => {
            if (task.id === taskId) {
              return { ...task, ...updates };
            }
            if (task.subtasks && task.subtasks.length > 0) {
              return { ...task, subtasks: updateInTree(task.subtasks) };
            }
            return task;
          });
        };
        return updateInTree(old);
      });

      return { previousTasks, listId };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks && context?.listId) {
        queryClient.setQueryData(['tasks', context.listId], context.previousTasks);
      }
    },
  });
};

/**
 * 切换任务完成状态
 */
export const useToggleTaskComplete = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, completed }) => {
      return await updateTask(taskId, { status: completed ? 'completed' : 'pending' });
    },
    onMutate: async ({ taskId, completed }) => {
      // 找到任务所属的列表
      const allQueries = queryClient.getQueryCache().getAll();
      let listId = null;

      for (const query of allQueries) {
        const tasks = query.state.data;
        if (Array.isArray(tasks) && tasks.some(t => t.id === taskId)) {
          const queryKey = query.queryKey;
          if (queryKey[0] === 'tasks' && queryKey[1] !== 'all' && queryKey[1] !== 'starred') {
            listId = queryKey[1];
            break;
          }
        }
      }

      if (!listId) return {};

      await queryClient.cancelQueries({ queryKey: ['tasks', listId] });
      const previousTasks = queryClient.getQueryData(['tasks', listId]);

      // 乐观更新
      queryClient.setQueryData(['tasks', listId], (old = []) => {
        const updateInTree = (tasks) => {
          return tasks.map(task => {
            if (task.id === taskId) {
              return { ...task, completed };
            }
            if (task.subtasks && task.subtasks.length > 0) {
              return { ...task, subtasks: updateInTree(task.subtasks) };
            }
            return task;
          });
        };
        return updateInTree(old);
      });

      return { previousTasks, listId };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks && context?.listId) {
        queryClient.setQueryData(['tasks', context.listId], context.previousTasks);
      }
    },
  });
};

/**
 * 切换任务星标状态
 */
export const useToggleTaskStar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, starred }) => {
      return await updateTask(taskId, { is_starred: starred });
    },
    onMutate: async ({ taskId, starred }) => {
      const allQueries = queryClient.getQueryCache().getAll();
      let affectedQueries = [];

      for (const query of allQueries) {
        const tasks = query.state.data;
        if (Array.isArray(tasks) && tasks.some(t => t.id === taskId)) {
          affectedQueries.push(query.queryKey);
          await queryClient.cancelQueries({ queryKey: query.queryKey });
        }
      }

      const previousData = {};
      affectedQueries.forEach(queryKey => {
        previousData[JSON.stringify(queryKey)] = queryClient.getQueryData(queryKey);
      });

      // 乐观更新所有相关查询
      affectedQueries.forEach(queryKey => {
        queryClient.setQueryData(queryKey, (old = []) => {
          const updateInTree = (tasks) => {
            return tasks.map(task => {
              if (task.id === taskId) {
                return { ...task, starred };
              }
              if (task.subtasks && task.subtasks.length > 0) {
                return { ...task, subtasks: updateInTree(task.subtasks) };
              }
              return task;
            });
          };
          return updateInTree(old);
        });
      });

      return { previousData, affectedQueries };
    },
    onError: (err, variables, context) => {
      if (context?.previousData && context?.affectedQueries) {
        context.affectedQueries.forEach(queryKey => {
          const data = context.previousData[JSON.stringify(queryKey)];
          if (data) {
            queryClient.setQueryData(queryKey, data);
          }
        });
      }
    },
  });
};

/**
 * 删除任务 Mutation
 */
export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId) => {
      return await deleteTask(taskId);
    },
    onMutate: async (taskId) => {
      const allQueries = queryClient.getQueryCache().getAll();
      let listId = null;

      for (const query of allQueries) {
        const tasks = query.state.data;
        if (Array.isArray(tasks) && tasks.some(t => t.id === taskId)) {
          const queryKey = query.queryKey;
          if (queryKey[0] === 'tasks' && queryKey[1] !== 'all' && queryKey[1] !== 'starred') {
            listId = queryKey[1];
            break;
          }
        }
      }

      if (!listId) return {};

      await queryClient.cancelQueries({ queryKey: ['tasks', listId] });
      const previousTasks = queryClient.getQueryData(['tasks', listId]);

      // 乐观删除
      queryClient.setQueryData(['tasks', listId], (old = []) => {
        const removeFromTree = (tasks) => {
          return tasks.filter(task => {
            if (task.id === taskId) return false;
            if (task.subtasks && task.subtasks.length > 0) {
              return { ...task, subtasks: removeFromTree(task.subtasks) };
            }
            return true;
          });
        };
        return removeFromTree(old);
      });

      return { previousTasks, listId };
    },
    onSuccess: () => {
      // 刷新所有任务查询
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks && context?.listId) {
        queryClient.setQueryData(['tasks', context.listId], context.previousTasks);
      }
    },
  });
};

/**
 * 更新任务详情（标题、描述等）
 */
export const useUpdateTaskDetails = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, title, details }) => {
      const updates = {};
      if (title !== undefined) updates.title = title;
      if (details !== undefined) updates.content_md = details;
      return await updateTask(taskId, updates);
    },
    onMutate: async ({ taskId, title, details }) => {
      const allQueries = queryClient.getQueryCache().getAll();
      let listId = null;

      for (const query of allQueries) {
        const tasks = query.state.data;
        if (Array.isArray(tasks) && tasks.some(t => t.id === taskId)) {
          const queryKey = query.queryKey;
          if (queryKey[0] === 'tasks' && queryKey[1] !== 'all' && queryKey[1] !== 'starred') {
            listId = queryKey[1];
            break;
          }
        }
      }

      if (!listId) return {};

      await queryClient.cancelQueries({ queryKey: ['tasks', listId] });
      const previousTasks = queryClient.getQueryData(['tasks', listId]);

      // 乐观更新
      queryClient.setQueryData(['tasks', listId], (old = []) => {
        const updateInTree = (tasks) => {
          return tasks.map(task => {
            if (task.id === taskId) {
              const updated = { ...task };
              if (title !== undefined) updated.title = title;
              if (details !== undefined) updated.details = details;
              return updated;
            }
            if (task.subtasks && task.subtasks.length > 0) {
              return { ...task, subtasks: updateInTree(task.subtasks) };
            }
            return task;
          });
        };
        return updateInTree(old);
      });

      return { previousTasks, listId };
    },
    onError: (err, variables, context) => {
      if (context?.previousTasks && context?.listId) {
        queryClient.setQueryData(['tasks', context.listId], context.previousTasks);
      }
    },
  });
};

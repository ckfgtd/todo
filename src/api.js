/**
 * API 服务 - 连接到 FastAPI 后端
 * 基础 URL: http://localhost:8000
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============== 列表 API ==============

/**
 * 获取所有列表
 */
export const fetchLists = async () => {
  const response = await api.get('/lists');
  return response.data;
};

/**
 * 获取单个列表详情
 */
export const fetchList = async (listId) => {
  const response = await api.get(`/lists/${listId}`);
  return response.data;
};

/**
 * 创建新列表
 */
export const createList = async (listData) => {
  const response = await api.post('/lists', listData);
  return response.data;
};

/**
 * 更新列表
 */
export const updateList = async (listId, listData) => {
  const response = await api.patch(`/lists/${listId}`, listData);
  return response.data;
};

/**
 * 删除列表
 */
export const deleteList = async (listId) => {
  await api.delete(`/lists/${listId}`);
  return true;
};

// ============== 任务 API ==============

/**
 * 获取指定列表的所有任务（包含子任务的树形结构）
 */
export const fetchTasks = async (listId, includeCompleted = true) => {
  const response = await api.get(`/lists/${listId}/tasks`, {
    params: { include_completed: includeCompleted }
  });
  return response.data;
};

/**
 * 获取所有任务（跨列表）
 */
export const fetchAllTasks = async () => {
  const response = await api.get('/tasks/all');
  return response.data;
};

/**
 * 获取星标任务
 */
export const fetchStarredTasks = async () => {
  const response = await api.get('/tasks/starred');
  return response.data;
};

/**
 * 获取单个任务详情
 */
export const fetchTask = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}`);
  return response.data;
};

/**
 * 创建新任务
 */
export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

/**
 * 更新任务
 */
export const updateTask = async (taskId, taskData) => {
  const response = await api.patch(`/tasks/${taskId}`, taskData);
  return response.data;
};

/**
 * 删除任务
 */
export const deleteTask = async (taskId) => {
  await api.delete(`/tasks/${taskId}`);
  return true;
};

/**
 * 批量重新排序任务
 */
export const reorderTasks = async (taskIds) => {
  const response = await api.patch('/tasks/reorder', { task_ids: taskIds });
  return response.data;
};

// ============== 辅助函数 ==============

/**
 * 将后端任务格式转换为前端格式
 */
export const transformTask = (backendTask) => {
  return {
    id: backendTask.id,
    title: backendTask.title,
    completed: backendTask.status === 'completed',
    starred: backendTask.is_starred,
    listId: backendTask.list_id,
    parentId: backendTask.parent_id,
    details: backendTask.content_md || '',
    dueDate: backendTask.due_date,
    position: backendTask.position,
    createdAt: backendTask.created_at,
    updatedAt: backendTask.updated_at,
    subtasks: (backendTask.subtasks || []).map(transformTask),
  };
};

/**
 * 将前端任务格式转换为后端格式
 */
export const transformTaskToBackend = (frontendTask) => {
  return {
    title: frontendTask.title,
    content_md: frontendTask.details || '',
    status: frontendTask.completed ? 'completed' : 'pending',
    is_starred: frontendTask.starred || false,
    list_id: frontendTask.listId,
    parent_id: frontendTask.parentId || null,
    due_date: frontendTask.dueDate || null,
    position: frontendTask.position || 0,
  };
};

/**
 * 将后端列表格式转换为前端格式
 */
export const transformList = (backendList) => {
  return {
    id: backendList.id,
    name: backendList.title,
    color: backendList.color,
    icon: backendList.icon,
    isSmart: backendList.is_smart,
    position: backendList.position,
    count: backendList.task_count || 0,
  };
};

export default api;

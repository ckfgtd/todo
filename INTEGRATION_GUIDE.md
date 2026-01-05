# React UI 与 FastAPI 后端集成指南

## 已完成的工作

### 1. ✅ 依赖安装
```bash
npm install axios @tanstack/react-query
```

### 2. ✅ 文件创建
- `src/api.js` - API 服务层，包含所有后端调用函数
- `src/hooks.js` - React Query hooks 和 mutations（带乐观更新）
- `src/main.jsx` - 已添加 QueryClientProvider

### 3. ✅ 核心功能

#### API 服务 (`api.js`)
- `fetchLists()` - 获取所有列表
- `fetchTasks(listId)` - 获取列表任务（树形结构）
- `createTask(taskData)` - 创建任务
- `updateTask(taskId, updates)` - 更新任务
- `deleteTask(taskId)` - 删除任务
- `transformTask()` - 数据格式转换

#### React Query Hooks (`hooks.js`)
- `useLists()` - 获取列表
- `useTasks(listId)` - 获取任务
- `useCreateTask()` - 创建任务（乐观更新）
- `useUpdateTask()` - 更新任务（乐观更新）
- `useToggleTaskComplete()` - 切换完成状态（乐观更新）
- `useToggleTaskStar()` - 切换星标（乐观更新）
- `useDeleteTask()` - 删除任务（乐观更新）
- `useUpdateTaskDetails()` - 更新详情（乐观更新）

## 如何修改 App.jsx

### 步骤 1: 添加导入

在 App.jsx 顶部添加：

```jsx
import { useLists, useTasks } from './hooks';
```

### 步骤 2: 替换列表数据

**原代码:**
```jsx
const [lists] = useState(SAMPLE_LISTS);
```

**新代码:**
```jsx
const { data: lists = [], isLoading: listsLoading, error: listsError } = useLists();
```

### 步骤 3: 替换任务数据

**原代码:**
```jsx
const [tasks, setTasks] = useState(SAMPLE_TASKS);
```

**新代码:**
```jsx
// 根据 viewMode 和 selectedListIds 获取相应的任务
const getTasksToFetch = () => {
  if (viewMode === 'all') {
    // 使用 useAllTasks() hook
    return []; // 需要实现 useAllTasks
  } else if (viewMode === 'starred') {
    // 使用 useStarredTasks() hook
    return []; // 需要实现 useStarredTasks
  } else {
    // 使用选定的列表
    return selectedListIds;
  }
};

// 对每个选定的列表使用 useTasks
const taskQueries = selectedListIds.map(listId => useTasks(listId));

// 合并所有查询结果
const allTasks = taskQueries.flatMap(query => query.data || []);
const isLoading = taskQueries.some(query => query.isLoading);
```

### 步骤 4: 添加 Mutations

在组件中添加：

```jsx
import {
  useCreateTask,
  useToggleTaskComplete,
  useToggleTaskStar,
  useDeleteTask,
  useUpdateTaskDetails
} from './hooks';

const App = () => {
  // ... 其他代码

  // Mutations
  const createTaskMutation = useCreateTask();
  const toggleCompleteMutation = useToggleTaskComplete();
  const toggleStarMutation = useToggleTaskStar();
  const deleteTaskMutation = useDeleteTask();
  const updateDetailsMutation = useUpdateTaskDetails();

  // ... 其他代码
};
```

### 步骤 5: 替换事件处理函数

#### 切换任务完成状态

**原代码:**
```jsx
const handleToggleSubtask = (taskId, subtaskId) => {
  setTasks(tasks.map(task => {
    if (task.id === taskId) {
      return {
        ...task,
        subtasks: task.subtasks.map(sub =>
          sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
        )
      };
    }
    return task;
  }));
};
```

**新代码:**
```jsx
const handleToggleSubtask = (taskId, subtaskId) => {
  const task = allTasks.find(t => t.id === taskId);
  const subtask = task?.subtasks?.find(s => s.id === subtaskId);
  if (subtask) {
    toggleCompleteMutation.mutate({
      taskId: subtaskId,
      completed: !subtask.completed
    });
  }
};
```

#### 切换星标

**原代码:**
```jsx
const handleStarToggle = (taskId) => {
  setTasks(tasks.map(task =>
    task.id === taskId ? { ...task, starred: !task.starred } : task
  ));
};
```

**新代码:**
```jsx
const handleStarToggle = (taskId) => {
  const task = allTasks.find(t => t.id === taskId);
  if (task) {
    toggleStarMutation.mutate({
      taskId: taskId,
      starred: !task.starred
    });
  }
};
```

#### 创建任务

**原代码:**
```jsx
const handleAddTask = (listId) => {
  const newTask = {
    id: Date.now(),
    title: newTaskTitles[listId] || '新任务',
    completed: false,
    starred: false,
    listId: listId
  };
  setTasks([...tasks, newTask]);
  setNewTaskTitles({ ...newTaskTitles, [listId]: '' });
};
```

**新代码:**
```jsx
const handleAddTask = (listId) => {
  if (!newTaskTitles[listId]?.trim()) return;

  createTaskMutation.mutate({
    title: newTaskTitles[listId],
    listId: listId,
    completed: false,
    starred: false,
    details: '',
  });

  setNewTaskTitles({ ...newTaskTitles, [listId]: '' });
};
```

#### 更新任务详情

**原代码:**
```jsx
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
  const task = tasks.find(t => t.id === taskId);
  if (details && task && (details.title !== task.title || details.details !== task.details)) {
    setTasks(tasks.map(t =>
      t.id === taskId ? { ...t, ...details } : t
    ));
  }
};
```

**新代码:**
```jsx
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
  if (details) {
    updateDetailsMutation.mutate({
      taskId: taskId,
      title: details.title,
      details: details.details
    });
  }
};
```

### 步骤 6: 添加加载状态

在渲染部分添加：

```jsx
{listsLoading && <div>加载列表中...</div>}
{isLoading && <div>加载任务中...</div>}
{listsError && <div>加载失败: {listsError.message}</div>}
```

### 步骤 7: 更新 TaskListColumn 组件

修改 TaskListColumn 以使用新的数据结构：

```jsx
const TaskListColumn = ({ list, tasks: columnTasks }) => {
  // 使用传入的 columnTasks 而不是从全局 tasks 过滤
  const filteredTasks = columnTasks.filter(task => task.listId === list.id);

  // ... 其他代码保持不变
};
```

## 测试清单

- [ ] 列表正常加载
- [ ] 任务正常显示（包含子任务）
- [ ] 创建任务功能正常
- [ ] 切换完成状态有即时反馈（乐观更新）
- [ ] 切换星标有即时反馈（乐观更新）
- [ ] 更新任务标题和详情正常
- [ ] 删除任务功能正常
- [ ] 错误处理正常

## 关键注意事项

### 1. 乐观更新
所有 mutations 都实现了乐观更新，UI 会立即响应，无需等待服务器确认。

### 2. 数据转换
`api.js` 中的 `transformTask` 函数处理前后端数据格式转换：
- `status` ↔ `completed`
- `is_starred` ↔ `starred`
- `content_md` ↔ `details`
- `list_id` ↔ `listId`

### 3. 子任务支持
后端返回的子任务嵌套在 `subtasks` 字段中，前端需要正确处理树形结构。

### 4. 错误处理
如果 mutation 失败，React Query 会自动回滚到之前的状态。

## 性能优化

- React Query 自动缓存数据，减少不必要的 API 调用
- `staleTime` 设置为 5 分钟，避免频繁重新获取
- 乐观更新提供即时的用户反馈
- 仅在数据变化时重新渲染

## 下一步

1. 运行应用并测试所有功能
2. 检查浏览器控制台是否有错误
3. 验证网络请求是否正确
4. 测试离线场景和错误处理

## 调试技巧

### 查看 React Query DevTools
```bash
npm install @tanstack/react-query-devtools
```

在 `main.jsx` 中添加：
```jsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// 在 QueryClientProvider 内部添加
<ReactQueryDevtools initialIsOpen={false} />
```

### 查看网络请求
打开浏览器 DevTools → Network 标签，查看 API 调用

### 查看数据状态
在组件中添加：
```jsx
console.log('Lists:', lists);
console.log('Tasks:', allTasks);
```

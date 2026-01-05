# 🚀 前后端集成 - 快速参考

## ✨ 已创建的文件

### 核心文件
```
src/
├── api.js                      ← API 服务层（所有后端调用）
├── hooks.js                    ← React Query hooks + mutations
└── main.jsx                    ← QueryClient Provider（已修改）

文档/
├── INTEGRATION_GUIDE.md        ← 详细集成指南
├── FRONTEND_INTEGRATION_SUMMARY.md  ← 完成总结
└── App-integration.jsx         ← 集成示例代码
```

## 🎯 快速开始（3 步）

### 1. 确保后端运行
```bash
cd backend
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. 在 App.jsx 中添加导入
```javascript
import {
  useLists,
  useTasks,
  useCreateTask,
  useToggleTaskComplete,
  useToggleTaskStar,
  useDeleteTask,
  useUpdateTaskDetails
} from './hooks';
```

### 3. 替换数据获取方式
```javascript
// 旧方式
const [lists, setLists] = useState(SAMPLE_LISTS);
const [tasks, setTasks] = useState(SAMPLE_TASKS);

// 新方式
const { data: lists = [] } = useLists();
const { data: tasks = [] } = useTasks(listId);
```

## ⚡ 乐观更新示例

### 切换完成状态
```javascript
const toggleComplete = useToggleTaskComplete();

const handleToggle = (taskId) => {
  toggleComplete.mutate({
    taskId: taskId,
    completed: !currentStatus
  });
  // UI 立即更新，无需等待服务器！
};
```

### 创建任务
```javascript
const createTask = useCreateTask();

const handleAdd = () => {
  createTask.mutate({
    title: '新任务',
    listId: currentList,
    completed: false,
    starred: false
  });
  // 任务立即出现在列表中！
};
```

## 📊 API 端点速查

| 操作 | 方法 | 端点 |
|------|------|------|
| 获取列表 | GET | `/lists` |
| 获取任务 | GET | `/lists/{id}/tasks` |
| 创建任务 | POST | `/tasks` |
| 更新任务 | PATCH | `/tasks/{id}` |
| 删除任务 | DELETE | `/tasks/{id}` |
| 星标任务 | GET | `/tasks/starred` |
| 所有任务 | GET | `/tasks/all` |

## 🔑 核心概念

### 乐观更新
用户操作 → UI 立即更新 → 后台发送请求 → 成功则保持，失败则回滚

### 数据转换
`api.js` 自动处理前后端格式差异：
- `completed` ↔ `status`
- `starred` ↔ `is_starred`
- `details` ↔ `content_md`

### 查询缓存
React Query 自动缓存 5 分钟，避免重复请求

## 🛠️ 常用 Hooks

### 查询数据
```javascript
const { data, isLoading, error } = useLists();
const { data: tasks } = useTasks(listId);
```

### 修改数据（带乐观更新）
```javascript
const createTask = useCreateTask();
const updateTask = useUpdateTask();
const toggleComplete = useToggleTaskComplete();
const toggleStar = useToggleTaskStar();
const deleteTask = useDeleteTask();
const updateDetails = useUpdateTaskDetails();
```

## 📱 测试清单

- [ ] 列表加载
- [ ] 任务显示（含子任务）
- [ ] 创建任务
- [ ] 切换完成（即时）
- [ ] 切换星标（即时）
- [ ] 更新详情
- [ ] 删除任务

## 🐛 调试技巧

### 查看请求
浏览器 DevTools → Network

### 安装 DevTools
```bash
npm install @tanstack/react-query-devtools
```

### 日志调试
```javascript
console.log('Lists:', lists);
console.log('Tasks:', tasks);
```

## 📚 详细文档

- **集成指南**: `INTEGRATION_GUIDE.md`
- **完成总结**: `FRONTEND_INTEGRATION_SUMMARY.md`
- **代码示例**: `App-integration.jsx`
- **API 文档**: http://localhost:8000/docs

## 🎉 完成！

前后端已完全集成，享受闪电般的用户体验！⚡

---

**服务地址:**
- 前端: http://localhost:5173
- 后端: http://localhost:8000
- API 文档: http://localhost:8000/docs

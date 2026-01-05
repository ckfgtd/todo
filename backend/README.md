# Google Tasks Clone - FastAPI 后端

基于 FastAPI + SQLite + SQLAlchemy 的异步后端 API。

## 🚀 快速开始

### 安装依赖
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# 或 venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 启动服务器
```bash
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

服务器将在 `http://localhost:8000` 启动。

### API 文档
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 📚 API 端点

### 健康检查
- `GET /` - 根路径
- `GET /health` - 健康检查

### 列表管理
- `GET /lists` - 获取所有列表
- `GET /lists/{list_id}` - 获取单个列表
- `POST /lists` - 创建新列表
- `PATCH /lists/{list_id}` - 更新列表
- `DELETE /lists/{list_id}` - 删除列表

### 任务管理
- `GET /lists/{list_id}/tasks` - 获取列表的所有任务（含子任务树）
- `GET /tasks/starred` - 获取所有加星标的任务
- `GET /tasks/all` - 获取所有任务
- `GET /tasks/{task_id}` - 获取单个任务
- `POST /tasks` - 创建新任务（或子任务）
- `PATCH /tasks/{task_id}` - 更新任务
- `DELETE /tasks/{task_id}` - 删除任务
- `PATCH /tasks/reorder` - 批量重新排序任务

## 🗄️ 数据库模型

### Lists 表
```python
id: str (UUID)
title: str
is_smart: bool  # 是否为智能视图
color: str  # 列表颜色
icon: str  # 图标名称
position: float  # 排序位置
created_at: datetime
updated_at: datetime
```

### Tasks 表
```python
id: str (UUID)
list_id: str (Foreign Key)
parent_id: str (nullable)  # 父任务ID
title: str
content_md: Text  # 详细说明（Markdown）
status: str  # 'pending' 或 'completed'
due_date: datetime (nullable)
is_starred: bool
position: float  # 排序位置
created_at: datetime
updated_at: datetime
```

## 📝 API 使用示例

### 创建任务
```bash
curl -X POST http://localhost:8000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "完成项目报告",
    "list_id": "list-uuid-here",
    "content_md": "详细说明...",
    "due_date": "2024-12-31T23:59:59",
    "is_starred": true
  }'
```

### 更新任务
```bash
curl -X PATCH http://localhost:8000/tasks/{task_id} \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed",
    "position": 1.0
  }'
```

### 获取列表及其任务
```bash
curl http://localhost:8000/lists/{list_id}/tasks?include_completed=true
```

### 批量重新排序
```bash
curl -X PATCH http://localhost:8000/tasks/reorder \
  -H "Content-Type: application/json" \
  -d '{
    "task_ids": ["id1", "id2", "id3"]
  }'
```

## ⚙️ 配置

### CORS
已配置允许来自以下域名的跨域请求：
- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://10.248.127.21:5173`
- `*` (所有来源，开发环境)

### 数据库
- 使用 SQLite 数据库
- 数据库文件: `backend/tasks.db`
- 首次启动时自动创建表和默认数据

## 🔧 技术栈

- **FastAPI** - 现代化的 Web 框架
- **SQLAlchemy 2.0** - 异步 ORM
- **Pydantic** - 数据验证
- **aiosqlite** - 异步 SQLite 驱动
- **Uvicorn** - ASGI 服务器

## 📦 默认数据

首次启动时，会自动创建以下默认列表：
- 所有任务 (智能视图)
- 已加星标 (智能视图)
- 个人
- 工作

## 🎯 特性

✅ 异步请求处理
✅ 自动 API 文档生成 (Swagger/ReDoc)
✅ Pydantic 数据验证
✅ 树形任务结构（子任务支持）
✅ 拖放排序支持
✅ CORS 跨域支持
✅ RESTful API 设计

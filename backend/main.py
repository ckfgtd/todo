"""
FastAPI 主应用程序
Google Tasks 克隆后端 API
"""
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from sqlalchemy.orm import selectinload
from typing import List, Optional
from datetime import datetime
import uuid

from models import List as ListModel, Task as TaskModel
from schemas import (
    ListCreate, ListUpdate, ListResponse,
    TaskCreate, TaskUpdate, TaskResponse, TaskResponseFlat
)
from database import init_db, get_db

# ============== FastAPI 应用 ==============
app = FastAPI(
    title="Google Tasks Clone API",
    description="Google Tasks 克隆的后端 API",
    version="1.0.0"
)

# ============== CORS 配置 ==============
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://10.248.127.21:5173",
        "*"  # 允许所有来源（开发环境）
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============== 启动事件 ==============
@app.on_event("startup")
async def startup_event():
    """应用启动时初始化数据库"""
    await init_db()
    print("✓ 数据库初始化完成")


# ============== 辅助函数 ==============
async def get_list_with_task_count(db: AsyncSession, list_id: str) -> Optional[ListModel]:
    """获取列表及其任务数量"""
    result = await db.execute(
        select(ListModel)
        .options(selectinload(ListModel.tasks))
        .where(ListModel.id == list_id)
    )
    return result.scalars().first()


async def build_task_tree(tasks: List[TaskModel]) -> List[dict]:
    """构建任务树（包含子任务）"""
    # 手动构造任务字典，避免 Pydantic 的 lazy loading 问题
    task_map = {}
    for task in tasks:
        task_dict = {
            "id": task.id,
            "list_id": task.list_id,
            "parent_id": task.parent_id,
            "title": task.title,
            "content_md": task.content_md,
            "status": task.status,
            "due_date": task.due_date.isoformat() if task.due_date else None,
            "is_starred": task.is_starred,
            "position": task.position,
            "created_at": task.created_at.isoformat(),
            "updated_at": task.updated_at.isoformat(),
            "subtasks": []
        }
        task_map[task.id] = task_dict

    # 构建树形结构
    root_tasks = []
    for task in tasks:
        task_dict = task_map[task.id]
        if task.parent_id is None:
            root_tasks.append(task_dict)
        else:
            if task.parent_id in task_map:
                task_map[task.parent_id]["subtasks"].append(task_dict)

    return root_tasks


# ============== 列表 API 端点 ==============
@app.get("/lists", response_model=List[ListResponse])
async def get_all_lists(db: AsyncSession = Depends(get_db)):
    """
    获取所有列表

    返回所有任务列表，包括每个列表的任务数量
    """
    result = await db.execute(select(ListModel).order_by(ListModel.position))
    lists = result.scalars().all()

    # 获取每个列表的任务数量
    list_responses = []
    for lst in lists:
        task_count_result = await db.execute(
            select(func.count(TaskModel.id))
            .where(TaskModel.list_id == lst.id)
            .where(TaskModel.parent_id.is_(None))
        )
        task_count = task_count_result.scalar() or 0

        list_dict = ListResponse.model_validate(lst).model_dump()
        list_dict["task_count"] = task_count
        list_responses.append(ListResponse(**list_dict))

    return list_responses


@app.get("/lists/{list_id}", response_model=ListResponse)
async def get_list(list_id: str, db: AsyncSession = Depends(get_db)):
    """获取单个列表详情"""
    lst = await get_list_with_task_count(db, list_id)
    if not lst:
        raise HTTPException(status_code=404, detail="列表未找到")

    task_count_result = await db.execute(
        select(func.count(TaskModel.id))
        .where(TaskModel.list_id == list_id)
        .where(TaskModel.parent_id.is_(None))
    )
    task_count = task_count_result.scalar() or 0

    list_dict = ListResponse.model_validate(lst).model_dump()
    list_dict["task_count"] = task_count
    return ListResponse(**list_dict)


@app.post("/lists", response_model=ListResponse, status_code=201)
async def create_list(list_data: ListCreate, db: AsyncSession = Depends(get_db)):
    """创建新列表"""
    new_list = ListModel(**list_data.model_dump())
    db.add(new_list)
    await db.commit()
    await db.refresh(new_list)

    list_dict = ListResponse.model_validate(new_list).model_dump()
    list_dict["task_count"] = 0
    return ListResponse(**list_dict)


@app.patch("/lists/{list_id}", response_model=ListResponse)
async def update_list(
    list_id: str,
    list_update: ListUpdate,
    db: AsyncSession = Depends(get_db)
):
    """更新列表"""
    lst = await get_list_with_task_count(db, list_id)
    if not lst:
        raise HTTPException(status_code=404, detail="列表未找到")

    # 更新字段
    update_data = list_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lst, field, value)

    await db.commit()
    await db.refresh(lst)

    task_count_result = await db.execute(
        select(func.count(TaskModel.id))
        .where(TaskModel.list_id == list_id)
        .where(TaskModel.parent_id.is_(None))
    )
    task_count = task_count_result.scalar() or 0

    list_dict = ListResponse.model_validate(lst).model_dump()
    list_dict["task_count"] = task_count
    return ListResponse(**list_dict)


@app.delete("/lists/{list_id}", status_code=204)
async def delete_list(list_id: str, db: AsyncSession = Depends(get_db)):
    """删除列表及其所有任务"""
    lst = await get_list_with_task_count(db, list_id)
    if not lst:
        raise HTTPException(status_code=404, detail="列表未找到")

    await db.delete(lst)
    await db.commit()
    return None


# ============== 任务 API 端点 ==============
@app.get("/lists/{list_id}/tasks")
async def get_tasks(
    list_id: str,
    include_completed: bool = Query(True, description="是否包含已完成的任务"),
    db: AsyncSession = Depends(get_db)
):
    """
    获取指定列表的所有任务（包括子任务）

    返回树形结构的任务列表
    """
    # 验证列表存在
    list_result = await db.execute(select(ListModel).where(ListModel.id == list_id))
    if not list_result.scalars().first():
        raise HTTPException(status_code=404, detail="列表未找到")

    # 构建查询
    query = select(TaskModel).where(TaskModel.list_id == list_id)

    if not include_completed:
        query = query.where(TaskModel.status == "pending")

    query = query.order_by(TaskModel.position)

    result = await db.execute(query)
    tasks = result.scalars().all()

    # 构建任务树
    task_tree = await build_task_tree(tasks)

    return task_tree


@app.get("/tasks/starred")
async def get_starred_tasks(db: AsyncSession = Depends(get_db)):
    """获取所有加星标的任务"""
    result = await db.execute(
        select(TaskModel)
        .where(TaskModel.is_starred == True)
        .where(TaskModel.parent_id.is_(None))
        .order_by(TaskModel.position)
    )
    tasks = result.scalars().all()

    # 获取所有子任务
    task_tree = await build_task_tree(tasks)

    return task_tree


@app.get("/tasks/all")
async def get_all_tasks(db: AsyncSession = Depends(get_db)):
    """获取所有任务（跨列表）"""
    result = await db.execute(
        select(TaskModel)
        .where(TaskModel.parent_id.is_(None))
        .order_by(TaskModel.list_id, TaskModel.position)
    )
    tasks = result.scalars().all()

    task_tree = await build_task_tree(tasks)

    return task_tree


@app.post("/tasks", response_model=TaskResponse, status_code=201)
async def create_task(task_data: TaskCreate, db: AsyncSession = Depends(get_db)):
    """
    创建新任务

    如果提供 parent_id，则创建为子任务
    """
    # 验证列表存在
    list_result = await db.execute(select(ListModel).where(ListModel.id == task_data.list_id))
    if not list_result.scalars().first():
        raise HTTPException(status_code=404, detail="列表未找到")

    # 如果提供了 parent_id，验证父任务存在
    if task_data.parent_id:
        parent_result = await db.execute(
            select(TaskModel).where(TaskModel.id == task_data.parent_id)
        )
        if not parent_result.scalars().first():
            raise HTTPException(status_code=404, detail="父任务未找到")

    # 创建任务
    new_task = TaskModel(**task_data.model_dump())
    db.add(new_task)
    await db.commit()
    await db.refresh(new_task, ["subtasks"])  # 刷新时包含子任务

    # 手动构造响应，避免 lazy loading 问题
    return TaskResponse(
        id=new_task.id,
        list_id=new_task.list_id,
        parent_id=new_task.parent_id,
        title=new_task.title,
        content_md=new_task.content_md,
        status=new_task.status,
        due_date=new_task.due_date,
        is_starred=new_task.is_starred,
        position=new_task.position,
        created_at=new_task.created_at,
        updated_at=new_task.updated_at,
        subtasks=[]  # 新任务没有子任务
    )


@app.get("/tasks/{task_id}")
async def get_task(task_id: str, db: AsyncSession = Depends(get_db)):
    """获取单个任务详情"""
    result = await db.execute(
        select(TaskModel)
        .options(selectinload(TaskModel.subtasks))
        .where(TaskModel.id == task_id)
    )
    task = result.scalars().first()

    if not task:
        raise HTTPException(status_code=404, detail="任务未找到")

    # 手动构造响应
    return {
        "id": task.id,
        "list_id": task.list_id,
        "parent_id": task.parent_id,
        "title": task.title,
        "content_md": task.content_md,
        "status": task.status,
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "is_starred": task.is_starred,
        "position": task.position,
        "created_at": task.created_at.isoformat(),
        "updated_at": task.updated_at.isoformat(),
        "subtasks": []  # 简化，不包含子任务详情
    }


@app.patch("/tasks/{task_id}")
async def update_task(
    task_id: str,
    task_update: TaskUpdate,
    db: AsyncSession = Depends(get_db)
):
    """
    更新任务

    支持更新任意字段：title, content_md, status, position, list_id, due_date, is_starred
    """
    result = await db.execute(
        select(TaskModel)
        .options(selectinload(TaskModel.subtasks))
        .where(TaskModel.id == task_id)
    )
    task = result.scalars().first()

    if not task:
        raise HTTPException(status_code=404, detail="任务未找到")

    # 更新字段
    update_data = task_update.model_dump(exclude_unset=True)

    # 如果要移动到另一个列表，验证目标列表存在
    if "list_id" in update_data:
        list_result = await db.execute(
            select(ListModel).where(ListModel.id == update_data["list_id"])
        )
        if not list_result.scalars().first():
            raise HTTPException(status_code=404, detail="目标列表未找到")

    for field, value in update_data.items():
        setattr(task, field, value)

    await db.commit()
    await db.refresh(task)

    # 手动构造响应
    return {
        "id": task.id,
        "list_id": task.list_id,
        "parent_id": task.parent_id,
        "title": task.title,
        "content_md": task.content_md,
        "status": task.status,
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "is_starred": task.is_starred,
        "position": task.position,
        "created_at": task.created_at.isoformat(),
        "updated_at": task.updated_at.isoformat(),
        "subtasks": []  # 简化，不包含子任务详情
    }


@app.delete("/tasks/{task_id}", status_code=204)
async def delete_task(task_id: str, db: AsyncSession = Depends(get_db)):
    """
    删除任务

    如果任务有子任务，子任务也会被级联删除
    """
    result = await db.execute(select(TaskModel).where(TaskModel.id == task_id))
    task = result.scalars().first()

    if not task:
        raise HTTPException(status_code=404, detail="任务未找到")

    await db.delete(task)
    await db.commit()
    return None


@app.patch("/tasks/reorder", response_model=List[TaskResponse])
async def reorder_tasks(
    task_ids: List[str],
    db: AsyncSession = Depends(get_db)
):
    """
    批量重新排序任务

    请求体: {"task_ids": ["id1", "id2", "id3"]}
    按照提供的顺序更新所有任务的 position 字段
    """
    # 验证所有任务存在
    result = await db.execute(
        select(TaskModel).where(TaskModel.id.in_(task_ids))
    )
    tasks = result.scalars().all()

    if len(tasks) != len(task_ids):
        raise HTTPException(status_code=400, detail="部分任务不存在")

    # 更新 position
    task_map = {task.id: task for task in tasks}
    for index, task_id in enumerate(task_ids):
        task = task_map[task_id]
        task.position = float(index)

    await db.commit()

    # 返回更新后的任务列表
    updated_result = await db.execute(
        select(TaskModel)
        .where(TaskModel.id.in_(task_ids))
        .order_by(TaskModel.position)
    )
    updated_tasks = updated_result.scalars().all()

    return [TaskResponse.model_validate(task) for task in updated_tasks]


# ============== 健康检查 ==============
@app.get("/health")
async def health_check():
    """健康检查端点"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }


# ============== 根路径 ==============
@app.get("/")
async def root():
    """根路径"""
    return {
        "message": "Google Tasks Clone API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "lists": "/lists",
            "tasks": "/lists/{list_id}/tasks",
            "starred": "/tasks/starred",
            "all_tasks": "/tasks/all"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)

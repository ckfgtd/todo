"""
Pydantic schemas 用于请求和响应验证
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ============== List Schemas ==============
class ListBase(BaseModel):
    title: str
    is_smart: bool = False
    color: str = "#4285f4"
    icon: str = "List"
    position: float = 0


class ListCreate(ListBase):
    pass


class ListUpdate(BaseModel):
    title: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None
    position: Optional[float] = None


class ListResponse(ListBase):
    id: str
    created_at: datetime
    updated_at: datetime
    task_count: int = 0

    class Config:
        from_attributes = True


# ============== Task Schemas ==============
class TaskBase(BaseModel):
    title: str
    content_md: Optional[str] = None
    status: str = "pending"
    is_starred: bool = False
    position: float = 0


class TaskCreate(TaskBase):
    list_id: str
    parent_id: Optional[str] = None
    due_date: Optional[datetime] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    content_md: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[datetime] = None
    is_starred: Optional[bool] = None
    position: Optional[float] = None
    list_id: Optional[str] = None


class TaskResponse(TaskBase):
    id: str
    list_id: str
    parent_id: Optional[str] = None
    due_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    subtasks: List['TaskResponse'] = []

    class Config:
        from_attributes = True


# 更新前向引用
TaskResponse.model_rebuild()


# ============== 子任务响应（简化版，避免无限递归）============
class TaskResponseFlat(TaskResponse):
    """扁平化的任务响应，不包含嵌套的 subtasks"""
    subtasks: List[dict] = []

    class Config:
        from_attributes = True

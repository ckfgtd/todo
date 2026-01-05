"""
SQLAlchemy 数据库模型定义
"""
from sqlalchemy import Column, String, Boolean, DateTime, Float, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

Base = declarative_base()


class List(Base):
    """任务列表模型"""
    __tablename__ = "lists"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    is_smart = Column(Boolean, default=False, nullable=False)  # 是否为智能视图（我的任务/已加星标）
    color = Column(String, default="#4285f4")  # 列表颜色
    icon = Column(String, default="List")  # 图标名称
    position = Column(Float, default=0)  # 排序位置
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关联任务
    tasks = relationship("Task", back_populates="list", cascade="all, delete-orphan")


class Task(Base):
    """任务模型"""
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    list_id = Column(String, ForeignKey("lists.id"), nullable=False)
    parent_id = Column(String, ForeignKey("tasks.id"), nullable=True)  # 父任务ID（用于子任务）

    title = Column(String, nullable=False)
    content_md = Column(Text, nullable=True)  # 详细说明（Markdown格式）
    status = Column(String, default="pending", nullable=False)  # pending 或 completed
    due_date = Column(DateTime, nullable=True)  # 截止日期
    is_starred = Column(Boolean, default=False, nullable=False)  # 是否加星标
    position = Column(Float, default=0)  # 排序位置（用于拖放）

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关联
    list = relationship("List", back_populates="tasks")
    parent = relationship("Task", remote_side=[id], backref="subtasks")

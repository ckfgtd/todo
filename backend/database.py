"""
数据库配置和初始化
"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import selectinload
from typing import AsyncGenerator
import os
from models import Base, List, Task

# 数据库文件路径
DB_FILE = os.path.join(os.path.dirname(__file__), "tasks.db")
DATABASE_URL = f"sqlite+aiosqlite:///{DB_FILE}"

# 创建异步引擎
engine = create_async_engine(
    DATABASE_URL,
    echo=False,  # 生产环境设为 False，调试时设为 True
)

# 创建异步 Session 工厂
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db():
    """获取数据库 Session - FastAPI 依赖注入"""
    session = AsyncSessionLocal()
    try:
        yield session
    finally:
        await session.close()


async def init_db():
    """初始化数据库表"""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # 创建默认列表（如果不存在）
    async with AsyncSessionLocal() as session:
        # 检查是否已有列表
        from sqlalchemy import select
        result = await session.execute(select(List))
        if result.scalars().first() is None:
            # 创建示例列表
            default_lists = [
                List(
                    title="所有任务",
                    is_smart=True,
                    color="#4285f4",
                    icon="CheckCircle2",
                    position=0
                ),
                List(
                    title="已加星标",
                    is_smart=True,
                    color="#fbbc04",
                    icon="Star",
                    position=1
                ),
                List(
                    title="个人",
                    is_smart=False,
                    color="#34a853",
                    icon="Home",
                    position=2
                ),
                List(
                    title="工作",
                    is_smart=False,
                    color="#ea4335",
                    icon="Briefcase",
                    position=3
                ),
            ]
            session.add_all(default_lists)
            await session.commit()
            print("✓ 默认列表已创建")


async def close_db():
    """关闭数据库连接"""
    await engine.dispose()

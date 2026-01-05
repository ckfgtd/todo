"""
FastAPI 后端 API 测试脚本
测试所有主要功能：列表管理、任务管理、子任务等
"""
import requests
import json
from typing import Dict, Any

# API 基础 URL
BASE_URL = "http://localhost:8000"


def print_section(title: str):
    """打印分隔线"""
    print(f"\n{'=' * 60}")
    print(f"  {title}")
    print(f"{'=' * 60}\n")


def print_response(response: requests.Response, title: str = ""):
    """打印响应结果"""
    if title:
        print(f"\n{title}:")
    print(f"状态码: {response.status_code}")
    if response.status_code < 400:
        try:
            print(json.dumps(response.json(), indent=2, ensure_ascii=False))
        except:
            print(response.text)
    else:
        print(f"错误: {response.text}")


def test_health_check():
    """测试健康检查"""
    print_section("1. 健康检查")
    response = requests.get(f"{BASE_URL}/health")
    print_response(response, "健康检查")


def test_get_lists():
    """测试获取所有列表"""
    print_section("2. 获取所有列表")
    response = requests.get(f"{BASE_URL}/lists")
    print_response(response, "所有列表")
    return response.json() if response.status_code == 200 else []


def test_create_task(list_id: str):
    """测试创建任务"""
    print_section("3. 创建新任务")

    task_data = {
        "title": "测试任务 - FastAPI",
        "list_id": list_id,
        "content_md": "这是通过 API 测试脚本创建的任务",
        "is_starred": True,
        "status": "pending"
    }

    response = requests.post(f"{BASE_URL}/tasks", json=task_data)
    print_response(response, "创建任务")
    return response.json() if response.status_code == 201 else None


def test_create_subtask(list_id: str, parent_id: str):
    """测试创建子任务"""
    print_section("4. 创建子任务")

    subtask_data = {
        "title": "子任务 - 测试",
        "list_id": list_id,
        "parent_id": parent_id,
        "content_md": "这是一个子任务"
    }

    response = requests.post(f"{BASE_URL}/tasks", json=subtask_data)
    print_response(response, "创建子任务")
    return response.json() if response.status_code == 201 else None


def test_get_list_tasks(list_id: str):
    """测试获取列表任务（包含子任务）"""
    print_section("5. 获取列表任务（树形结构）")

    response = requests.get(f"{BASE_URL}/lists/{list_id}/tasks")
    print_response(response, "列表任务")
    return response.json() if response.status_code == 200 else []


def test_get_all_tasks():
    """测试获取所有任务"""
    print_section("6. 获取所有任务（跨列表）")

    response = requests.get(f"{BASE_URL}/tasks/all")
    print_response(response, "所有任务")
    return response.json() if response.status_code == 200 else []


def test_get_starred_tasks():
    """测试获取星标任务"""
    print_section("7. 获取星标任务")

    response = requests.get(f"{BASE_URL}/tasks/starred")
    print_response(response, "星标任务")
    return response.json() if response.status_code == 200 else []


def test_update_task(task_id: str):
    """测试更新任务"""
    print_section("8. 更新任务")

    update_data = {
        "title": "测试任务（已更新）",
        "status": "completed"
    }

    response = requests.patch(f"{BASE_URL}/tasks/{task_id}", json=update_data)
    print_response(response, "更新后的任务")
    return response.json() if response.status_code == 200 else None


def test_get_single_task(task_id: str):
    """测试获取单个任务详情"""
    print_section("9. 获取单个任务详情")

    response = requests.get(f"{BASE_URL}/tasks/{task_id}")
    print_response(response, "任务详情")
    return response.json() if response.status_code == 200 else None


def test_delete_task(task_id: str):
    """测试删除任务"""
    print_section("10. 删除任务")

    response = requests.delete(f"{BASE_URL}/tasks/{task_id}")
    print_response(response, "删除结果")
    return response.status_code == 204


def main():
    """主测试流程"""
    print("\n" + "=" * 60)
    print("  Google Tasks Clone - FastAPI 后端测试")
    print("=" * 60)

    try:
        # 1. 健康检查
        test_health_check()

        # 2. 获取所有列表
        lists = test_get_lists()
        if not lists:
            print("❌ 没有可用的列表，测试终止")
            return

        # 使用第一个非智能视图列表进行测试
        test_list = next((lst for lst in lists if not lst["is_smart"]), lists[0])
        list_id = test_list["id"]
        print(f"\n✓ 使用测试列表: {test_list['title']} (ID: {list_id})")

        # 3. 创建任务
        task = test_create_task(list_id)
        if not task:
            print("❌ 创建任务失败，测试终止")
            return

        task_id = task["id"]
        print(f"\n✓ 创建任务成功 (ID: {task_id})")

        # 4. 创建子任务
        subtask = test_create_subtask(list_id, task_id)
        if subtask:
            print(f"\n✓ 创建子任务成功 (ID: {subtask['id']})")

        # 5. 获取列表任务（验证子任务嵌套）
        tasks = test_get_list_tasks(list_id)

        # 6. 获取所有任务
        all_tasks = test_get_all_tasks()

        # 7. 获取星标任务
        starred_tasks = test_get_starred_tasks()

        # 8. 更新任务
        updated_task = test_update_task(task_id)

        # 9. 获取单个任务详情
        task_detail = test_get_single_task(task_id)

        # 10. 删除任务
        # delete_result = test_delete_task(task_id)
        # if delete_result:
        #     print(f"\n✓ 删除任务成功")

        print_section("✓ 测试完成！")
        print(f"\n测试统计:")
        print(f"  - 列表数量: {len(lists)}")
        print(f"  - 创建的任务: {task_id}")
        if subtask:
            print(f"  - 创建的子任务: {subtask['id']}")
        print(f"  - 列表任务数: {len(tasks)}")
        print(f"  - 所有任务数: {len(all_tasks)}")
        print(f"  - 星标任务数: {len(starred_tasks)}")

    except requests.exceptions.ConnectionError:
        print("\n❌ 无法连接到服务器，请确保后端服务正在运行")
        print(f"   服务器地址: {BASE_URL}")
    except Exception as e:
        print(f"\n❌ 测试过程中出错: {str(e)}")


if __name__ == "__main__":
    main()

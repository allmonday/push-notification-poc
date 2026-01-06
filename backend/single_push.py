#!/usr/bin/env python3
"""
立即发送一条测试推送到所有订阅者
"""
import requests
from datetime import datetime

API_URL = "http://localhost:8000"

def send_single_notification():
    """Send a single test notification"""
    try:
        # Get current subscriptions
        response = requests.get(f"{API_URL}/api/subscriptions")
        subscriptions = response.json()

        count = subscriptions.get("count", 0)

        if count == 0:
            print("❌ 暂无订阅者")
            return

        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        title = "🚀 手动测试推送"
        body = f"这是一条手动发送的测试消息\n时间: {timestamp}\n订阅者数量: {count}"

        print(f"正在发送推送给 {count} 个订阅者...")

        # Send broadcast notification
        response = requests.post(
            f"{API_URL}/api/broadcast",
            json={"title": title, "body": body},
            timeout=10
        )

        if response.status_code == 200:
            result = response.json()
            print(f"✅ 发送成功！")
            print(f"消息: {title}")
            print(f"详情: {json.dumps(result, indent=2, ensure_ascii=False)}")
        else:
            print(f"❌ 发送失败: {response.text}")

    except Exception as e:
        print(f"❌ 错误: {e}")

if __name__ == "__main__":
    send_single_notification()

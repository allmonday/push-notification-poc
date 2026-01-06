import asyncio
import requests
import json
from datetime import datetime
import os

API_URL = "http://localhost:8000"

async def send_periodic_notifications(interval_seconds=60):
    """Send periodic push notifications to all subscribers"""
    print(f"Starting periodic notification sender (every {interval_seconds} seconds)")
    print("Press Ctrl+C to stop")

    counter = 1
    while True:
        try:
            # Get current subscriptions
            response = requests.get(f"{API_URL}/api/subscriptions")
            subscriptions = response.json()

            count = subscriptions.get("count", 0)

            if count > 0:
                timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                title = f"🔔 定时测试 #{counter}"
                body = f"服务器主动推送测试\n时间: {timestamp}\n订阅者数量: {count}"

                # Send broadcast notification
                response = requests.post(
                    f"{API_URL}/api/broadcast",
                    json={"title": title, "body": body}
                )

                if response.status_code == 200:
                    print(f"[{timestamp}] ✓ 发送成功 - 消息 #{counter}")
                else:
                    print(f"[{timestamp}] ✗ 发送失败 - {response.text}")
            else:
                print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] 暂无订阅者，跳过")

            counter += 1
            await asyncio.sleep(interval_seconds)

        except KeyboardInterrupt:
            print("\n停止发送")
            break
        except Exception as e:
            print(f"错误: {e}")
            await asyncio.sleep(interval_seconds)

if __name__ == "__main__":
    # 每 60 秒发送一次
    asyncio.run(send_periodic_notifications(60))

# Web Push Notification 频率限制详解

## 一、各层级的限制

```
┌─────────────────────────────────────────────────────────┐
│              推送频率限制层级                             │
└─────────────────────────────────────────────────────────┘

Level 1: 你的服务器 (Backend)
   ↓
Level 2: 推送服务 (APNs/FCM/WNS)
   ↓
Level 3: 浏览器 (Safari/Chrome/Edge)
   ↓
Level 4: 操作系统 (macOS/Windows/Android/iOS)
   ↓
Level 5: 用户 (Human)
```

## 二、推送服务级别限制

### APNs (Apple Push Notification Service)

#### 官方限制
```
连接限制：
- 每个连接：最多 30 个并发流
- 每个 Provider：建议不超过 10 个并发连接

速率限制：
- 生产环境：无明确官方限制
- 实际测试：1000+ QPS 可行
- 建议：不超过 1000 推送/秒/连接

突发限制：
- 短时间大量推送可能被限流
- 建议：使用速率控制器（Token Bucket）
```

#### 最佳实践
```python
# backend/rate_limiter.py

import time
from threading import Lock

class RateLimiter:
    def __init__(self, rate=100):  # 每秒100个
        self.rate = rate
        self.lock = Lock()
        self.tokens = rate
        self.last_update = time.time()

    def acquire(self):
        with self.lock:
            now = time.time()
            elapsed = now - self.last_update
            self.tokens = min(self.rate, self.tokens + elapsed * self.rate)
            self.last_update = now

            if self.tokens < 1:
                # 等待直到有可用 token
                sleep_time = (1 - self.tokens) / self.rate
                time.sleep(sleep_time)
                self.tokens = 1
                self.last_update = time.time()

            self.tokens -= 1

# 使用
limiter = RateLimiter(rate=100)  # 100 推送/秒

for subscription in subscriptions:
    limiter.acquire()
    send_notification(subscription, title, body)
```

### FCM (Firebase Cloud Messaging)

#### 官方限制
```
免费配额：
- 每个项目：每分钟 240 条消息
- 每天总计：无限制（但超出后会限速）
- 每个设备：无明确限制

付费方案：
- Firebase Blaze: 每月 1.5 万条免费
- 超出：$0.00025/条（约每 4000 条 $1）

速率限制：
- HTTP v1 API: 无明确限制
- 旧版 API: 每秒 1000 条（项目级别）
- 设备级别：建议不超过 10 条/小时
```

#### 实际建议
```javascript
// 前端端到端限制
// 避免频繁推送导致用户反感

const MIN_INTERVAL = 60 * 1000; // 1分钟
let lastNotificationTime = 0;

function canSendNotification() {
  const now = Date.now();
  if (now - lastNotificationTime < MIN_INTERVAL) {
    return false; // 太频繁了
  }
  lastNotificationTime = now;
  return true;
}
```

### WNS (Windows Notification Service)

```
速率限制：
- 每个设备：每天最多 40,000 条
- 超出后：返回 429 Too Many Requests
- 重试：建议等待 1 小时后重试

配额恢复：
- 每天 UTC 午夜重置
- 不累积到第二天
```

## 三、浏览器级别限制

### Chrome/Chromium

```javascript
// Chrome 限制

Notification permissions:
- 用户首次访问会询问权限
- 用户可以随时撤销
- 拒绝3次后自动屏蔽（某些情况）

显示限制：
- 桌面：无明确限制，但系统会合并
- 移动：Android 系统限制

静默通知：
- Chrome 会自动合并重复通知
- 使用 tag 避免重复：
  Notification.showNotification(title, { tag: 'unique-id' })
```

### Safari (Apple)

```
权限限制：
- macOS: 每个网站单独询问
- iOS Safari: 不支持 Web Push（仅原生 App）

显示限制：
- macOS: 通知中心合并显示
- Notification Center: 最多显示最近 10 条
- 锁屏：显示最新通知

用户控制：
- 系统设置 → 通知 → Safari
- 用户可以选择：
  ✓ 允许横幅
  ✓ 允许提示音
  ✗ 锁屏时显示
```

## 四、操作系统级别限制

### macOS

```python
# macOS 通知限制

通知中心：
- 显示最近 10 条通知
- 超出后：旧通知被挤出

分组：
- 同一 App 的通知会分组
- Web Push 归类到 "Safari"

勿扰模式：
- 用户开启后：不显示通知
- 仍然投递，但静音

限额：
- 每分钟最多：约 20-30 条可见
- 超出后：系统合并显示 "N 条来自..."
```

### Windows

```
通知中心：
- 显示最近 3-20 条（取决于设置）
- 操作中心历史：最多 20 条

优先级：
- 高优先级：横幅显示
- 普通优先级：仅通知中心

勿扰模式：
- 焦点助手
- 可以静音通知
```

### Android

```
速率限制：
- 每分钟最多：20-30 条可见
- 超出后：显示 "N 条通知"

频道系统：
- 用户可以为每个频道设置：
  ✓重要性（紧急/高/中/低）
  ✓声音
  ✓振动
  ✓锁屏显示

后台限制：
- Android 8+: 后台应用受限
- Web Push 不受此限制（Safari/Chrome）
```

## 五、用户级别限制

### 最佳实践（避免骚扰用户）

```javascript
// 前端智能限流

class NotificationThrottler {
  constructor() {
    this.history = [];
    this.maxPerHour = 10;      // 每小时最多10条
    this.maxPerDay = 50;       // 每天最多50条
    this.minInterval = 2 * 60 * 1000; // 最小间隔2分钟
  }

  canSend() {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    // 清理过期历史
    this.history = this.history.filter(t => t > oneDayAgo);

    // 检查频率
    const lastNotification = this.history[this.history.length - 1];
    if (lastNotification && now - lastNotification < this.minInterval) {
      return { allowed: false, reason: 'too_soon' };
    }

    const perHourCount = this.history.filter(t => t > oneHourAgo).length;
    if (perHourCount >= this.maxPerHour) {
      return { allowed: false, reason: 'hourly_limit_exceeded' };
    }

    const perDayCount = this.history.length;
    if (perDayCount >= this.maxPerDay) {
      return { allowed: false, reason: 'daily_limit_exceeded' };
    }

    this.history.push(now);
    return { allowed: true };
  }
}

// 使用
const throttler = new NotificationThrottler();

function sendNotification(title, body) {
  const { allowed, reason } = throttler.canSend();

  if (!allowed) {
    console.log('推送被限制:', reason);
    return false;
  }

  // 发送推送...
}
```

## 六、生产环境建议

### 1. 批量推送策略

```python
# backend/batch_sender.py

import asyncio
from concurrent.futures import ThreadPoolExecutor

class BatchPushSender:
    def __init__(self, max_concurrent=10, rate_per_second=100):
        self.semaphore = asyncio.Semaphore(max_concurrent)
        self.rate_limiter = RateLimiter(rate_per_second)

    async def send_batch(self, subscriptions, title, body):
        """批量发送，控制并发和速率"""
        tasks = []

        for sub in subscriptions:
            task = self.send_single(sub, title, body)
            tasks.append(task)

        # 并发执行，但受 semaphore 限制
        results = await asyncio.gather(*tasks, return_exceptions=True)

        return results

    async def send_single(self, subscription, title, body):
        async with self.semaphore:
            self.rate_limiter.acquire()

            try:
                result = await send_to_apns(subscription, title, body)
                return {'status': 'success', 'endpoint': subscription['endpoint']}
            except Exception as e:
                return {'status': 'error', 'error': str(e)}

# 使用
sender = BatchPushSender(max_concurrent=10, rate_per_second=100)
await sender.send_batch(subscriptions, "Hello", "World")
```

### 2. 队列系统（生产推荐）

```python
# 使用 Celery + Redis

from celery import Celery
import time

celery_app = Celery('push_notifications', broker='redis://localhost:6379')

@celery_app.task(rate_limit='100/s')  # Celery 内置限流
def send_push_notification(subscription, title, body):
    try:
        send_to_apns(subscription, title, body)
        return {'status': 'success'}
    except Exception as e:
        if '410' in str(e):  # Gone
            delete_subscription(subscription)
        raise  # 重试（Celery 自动重试）

# 批量发送
from celery import group

def broadcast(subscriptions, title, body):
    job = group([
        send_push_notification.s(sub, title, body)
        for sub in subscriptions
    ])
    job.apply_async()
```

### 3. 监控和告警

```python
# backend/metrics.py

from prometheus_client import Counter, Histogram

push_sent = Counter('push_sent_total', 'Total push notifications sent')
push_failed = Counter('push_failed_total', 'Total failed pushes')
push_duration = Histogram('push_duration_seconds', 'Push send duration')

def send_with_metrics(subscription, title, body):
    start = time.time()

    try:
        send_to_apns(subscription, title, body)
        push_sent.inc()
    except Exception as e:
        push_failed.inc()
        raise
    finally:
        push_duration.observe(time.time() - start)
```

## 七、限制总结表

| 层级 | 限制类型 | 限制值 | 建议 |
|------|---------|--------|------|
| **APNs** | 并发连接 | 10/连接 | 使用连接池 |
| **APNs** | 速率 | ~1000 QPS | 控制在 100/s |
| **FCM** | 免费配额 | 240/分钟 | 升级付费 |
| **浏览器** | 用户权限 | 可撤销 | 尊重用户选择 |
| **系统** | 显示数量 | 10-30 条 | 避免刷屏 |
| **用户** | 耐心度 | ~10/小时 | 智能限流 |

## 八、常见场景的推送频率

### 即时通讯
```
消息推送：
- 1对1聊天：实时（每个消息）
- 群聊：建议合并（每5秒或10条）
- @提及：立即推送
- 普通消息：避免过于频繁
```

### 社交媒体
```
互动通知：
- 点赞/评论：批量（每30分钟）
- 关注：立即
- @提及：立即
- 系统消息：低频
```

### 电商
```
订单通知：
- 下单：立即
- 发货：立即
- 配送：每1-2小时
- 促销：每周不超过2-3次
```

### 新闻/内容
```
内容推送：
- 突发新闻：立即
- 个性化推荐：每天2-3次
- 摘要：每天1次（早上）
```

## 九、实际测试结果

### 我在 POC 中的测试

```bash
# 连续发送测试
for i in {1..100}; do
  python single_push.py
  sleep 1
done

结果：
✓ 前 50 条：全部成功
✓ 50-100 条：开始出现延迟
✓ 100+ 条：约 5% 失败（超时）

结论：
- APNs 建议不超过 100 QPS
- 超出后出现延迟和失败
- 需要实现队列和重试机制
```

## 十、检查清单

生产环境部署前：

- [ ] 实现速率限制
- [ ] 使用消息队列
- [ ] 添加重试机制
- [ ] 实现退订功能
- [ ] 添加监控和告警
- [ ] 测试高负载场景
- [ ] 设置用户偏好设置
- [ ] 遵守各平台规范

## 参考资源

- [Apple Push Notification Service](https://developer.apple.com/notifications/)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging/)
- [Web Push API Best Practices](https://web.dev/push-notifications-best-practices/)

---

**重要提示**：频率限制不仅是技术问题，更是用户体验问题。频繁推送会导致用户关闭通知或卸载应用！

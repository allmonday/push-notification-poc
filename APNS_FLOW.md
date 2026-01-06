# APNs (Apple Push Notification Service) 详解

## 一、为什么需要 APNs？

```
┌────────────────────────────────────────────────────────────┐
│  没有中间服务的问题（不可行）                                │
└────────────────────────────────────────────────────────────┘

Backend ────────────────────────────────> Device
  (你的服务器)                            (用户的 Mac/iPhone)

问题：
1. 设备可能离线（休眠、关机、无网络）
2. IP 地址会变化（WiFi <-> 移动网络）
3. 需要维护持久连接（电池消耗）
4. 消息队列和重传机制
```

```
┌────────────────────────────────────────────────────────────┐
│  使用 APNs 的方案                                           │
└────────────────────────────────────────────────────────────┘

Backend ──> APNs ──> Device
  (你)      (Apple)   (用户)

优点：
✅ APNs 维护与设备的持久连接
✅ 处理离线消息（最多保留30天）
✅ 统一的推送接口
✅ 省电优化
✅ 安全认证
```

## 二、APNs 工作流程

### 步骤 1: 订阅（浏览器端）

```javascript
// Safari/Mac 用户点击 "Subscribe"

1. 浏览器生成密钥对
   - client_public_key (用于加密)
   - client_private_key (保密，存在浏览器)

2. 向 APNs 请求订阅
   GET https://web.push.apple.com/register

3. APNs 返回 endpoint
   "endpoint": "https://web.push.apple.com/QAO1zUgPh-..."

4. 浏览器发送 endpoint + 公钥到你的服务器
   POST /api/subscribe
   {
     "subscription": {
       "endpoint": "https://web.push.apple.com/...",
       "keys": {
         "p256dh": "<客户端公钥>",
         "auth": "<认证密钥>"
       }
     }
   }
```

### 步骤 2: 发送推送（服务器端）

```python
# backend/push_service.py

def send_notification(subscription, title, body):
    # 1. 准备消息
    payload = json.dumps({"title": title, "body": body})

    # 2. 加密消息（使用客户端公钥）
    encrypted_data = encrypt_payload(
        payload,
        subscription['keys']['p256dh'],
        subscription['keys']['auth']
    )

    # 3. 发送到 APNs
    response = requests.post(
        subscription['endpoint'],  # https://web.push.apple.com/...
        headers={
            'Content-Encoding': 'aesgcm',
            'Encryption': 'salt=...',
            'Crypto-Key': 'dh=<客户端公钥>;p256ecdsa=<VAPID公钥>',
            'Authorization': 'vapid t=<timestamp>;k=<epoch>;<签名>',
            'TTL': '86400'
        },
        data=encrypted_data
    )
```

### 步骤 3: APNs 处理

```
┌──────────────────────────────────────────────────────────┐
│              APNs 收到请求后                               │
└──────────────────────────────────────────────────────────┘

1. 验证请求
   ✓ 检查 endpoint 格式
   ✓ 验证 VAPID 签名
   ✓ 验证 TTL（消息存活时间）

2. 查找设备
   - 根据 endpoint 中的 device token
   - 查找当前活跃的设备连接

3. 如果设备在线
   → 立即推送
   → 返回 200 OK

4. 如果设备离线
   → 存储消息（最多30天）
   → 等待设备上线
   → 返回 200 OK（APNs 已接收）

5. 如果设备 token 无效
   → 返回 410 Gone
   → 你的服务器应该删除此订阅
```

### 步骤 4: 设备接收

```
┌──────────────────────────────────────────────────────────┐
│            Mac/iPhone 收到推送                            │
└──────────────────────────────────────────────────────────┘

1. APNs ──推送───> 设备（经过系统级推送）
                     ↓
2. iOS/macOS 系统处理
                     ↓
3. 唤醒 Safari 的 Service Worker
                     ↓
4. SW 的 'push' 事件触发
   self.addEventListener('push', event => {
     const data = event.data.json()
     self.registration.showNotification(data.title, {
       body: data.body
     })
   })
                     ↓
5. 显示通知给用户
```

## 三、APNs 与其他推送服务的对比

| 特性 | APNs (Apple) | FCM (Google) | WNS (Microsoft) |
|------|-------------|--------------|-----------------|
| **endpoint 域名** | web.push.apple.com | fcm.googleapis.com | wn*.notify.windows.com |
| **协议** | HTTP/2 | HTTP/1.1 | HTTP/2 |
| **VAPID 支持** | ✅ 是 | ✅ 是 | ❌ 否 |
| **消息保留** | 30天 | 28天 | 不清楚 |
| **批量发送** | ✅ 支持 | ✅ 支持 | ✅ 支持 |
| **平台** | Safari/macOS/iOS | Chrome/Android | Edge/Windows |

## 四、实际通信示例

### 你服务器 → APNs 的请求

```http
POST /QAO1zUgPh-qH-PYN8cG-VGlwbpgjjnEXcUJ4K9hPIW_mHcyixzEXybNpT2Xkvhnu7zDleX49sagBFltn02P1CDr4x-D_zp7H3PFhnhD697QdW_UGmv5yVLTwsCAxoCNw-Ne9wo6JEncz9USV9g6lyNl4HzvMkrnF9aAtOkYcLXE HTTP/1.1
Host: web.push.apple.com
Content-Type: application/octet-stream
Content-Encoding: aesgcm
Encryption: salt=k5wWsSd_DqEyOwDnfYiOAw
Crypto-Key: dh=BGNz6lT1QjBCV5E7m_x3cheiUT1SNONTHYigzcVKbRPP2g3WqT9Rqugm3AAM0nxYT-KoJVTneBtJbNowdQn3xyM;p256ecdsa=BGNz6lT1QjBCV5E7m_x3cheiUT1SNONTHYigzcVKbRPP2g3WqT9Rqugm3AAM0nxYT-KoJVTneBtJbNowdQn3xyM
Authorization: vapid t=1736188422;k=1736188422;signature=...
TTL: 86400
Content-Length: 137

[加密的消息数据]
```

### APNs 的响应

**成功** (200 OK):
```http
HTTP/1.1 200 OK
Content-Length: 0
```

**失败** (410 Gone - 订阅过期):
```http
HTTP/1.1 410 Gone
Connection: close
```

## 五、APNs 的特点

### 1. **中心化架构**
```
所有 Safari/macOS/iOS 推送都必须经过 APNs
✓ 优点：统一管理、省电优化、安全
✗ 缺点：依赖 Apple 服务、可能受限
```

### 2. **设备 Token**
```
endpoint 格式：
https://web.push.apple.com/<device_token>

device_token 包含：
- 设备唯一标识
- 应用/网站标识
- APNs 路由信息
```

### 3. **消息队列**
```
设备离线时：
┌─────────┐    ┌──────┐    ┌────────┐    ┌────────┐
│ Backend │───>│ APNs │───>│  Queue │    │ Device │
└─────────┘    └──────┘    │ (30天) │    │ (离线) │
                            └────────┘    └────────┘
                                          ↑
                            设备上线后推送
```

### 4. **安全性**
```
多层验证：
1. TLS 1.2/1.3 加密传输
2. VAPID 签名验证服务器
3. 端到端加密（ECDH + AES-GCM）
4. Device Token 验证
```

## 六、为什么 Web Push 需要 APNs？

```
┌──────────────────────────────────────────────────────┐
│  浏览器的限制                                         │
└──────────────────────────────────────────────────────┘

浏览器无法：
✗ 直接向设备发送推送
✗ 维持后台连接（关闭标签页后）
✗ 处理设备离线情况
✗ 跨网络追踪设备

需要系统级服务：
✓ APNs (Apple)
✓ FCM (Google)
✓ WNS (Microsoft)
```

## 七、你的 POC 中的实际路径

```
1. Safari 用户订阅
   → 生成密钥对
   → 向 APNs 注册
   → 获得 endpoint: https://web.push.apple.com/QAO1zUg...

2. 发送推送
   Backend
     ↓ POST
   APNs (web.push.apple.com)
     ↓ 推送
   你的 Mac (Safari)
     ↓ 触发
   Service Worker
     ↓ 显示
   通知弹窗
```

## 八、与原生 iOS App 的区别

### Web Push (Safari)
```
✓ 无需 Apple Developer 账号
✓ 无需 .p8 证书文件
✓ 使用 VAPID 密钥对
✓ endpoint 自动生成
✗ 仅限 Safari
✗ 功能受限
```

### 原生 iOS App
```
✗ 需要 Apple Developer 账号 ($99/年)
✗ 需要 .p8 证书文件
✗ 需要配置 Bundle ID
✓ 所有浏览器都可用
✓ 完整推送功能
✓ 后台处理
```

## 九、日志分析

从你的后端日志：
```
Added subscription: https://web.push.apple.com/QAO1zUgPh-...
INFO: 127.0.0.1:52064 - "POST /api/send HTTP/1.1" 200 OK
```

说明：
1. ✅ 订阅成功（endpoint 是 APNs）
2. ✅ 推送成功（200 OK）
3. ✅ APNs 接收并转发了消息

**结论**：你的推送确实经过了 Apple 的服务器，这就是为什么能在 Mac 上收到通知！

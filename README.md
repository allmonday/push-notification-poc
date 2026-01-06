# Push Notification POC

A proof of concept for testing push notifications using Quasar Framework and FastAPI.

## Architecture

- **Frontend**: Quasar Framework (Vue 3) with PWA support
- **Backend**: FastAPI with Web Push support
- **Push Protocol**: Web Push API with VAPID authentication

## Browser Compatibility

| Platform | Support Status |
|----------|---------------|
| Chrome (Desktop) | ✅ Full support |
| Firefox (Desktop) | ✅ Full support |
| Chrome (Android) | ✅ Full support |
| Safari (iOS) | ⚠️ Very limited |
| Safari (Desktop) | ❌ Not supported |

### iOS Limitation

**Web Push is NOT fully supported on iOS Safari.** For testing iOS push notifications, you have two options:

#### Option 1: Use Capacitor for Native iOS App (Recommended)

To test push notifications on iOS, you need to build a native iOS app using Capacitor:

1. Add Capacitor to your Quasar project:
```bash
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/ios
npx cap init
npx cap add ios
```

2. Configure APNs (see below for setup instructions)

3. Install the push notifications plugin:
```bash
npm install @capacitor/push-notifications
npx cap sync
```

4. Build and run on iOS:
```bash
quasar build
npx cap copy
npx cap open ios
```

#### Option 2: Test on Other Platforms

For this POC, test on:
- Chrome/Firefox on Desktop
- Chrome on Android

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- pip

### Backend Setup (FastAPI)

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment and install dependencies:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. Start the FastAPI server:
```bash
python main.py
```

The server will:
- Generate VAPID keys (save them to `.env` file for persistence)
- Start on `http://localhost:8000`
- Display the VAPID public key in the console

4. (Optional) Save the generated VAPID keys to `.env`:
```bash
cp .env.example .env
# Edit .env and add the displayed keys
```

### Frontend Setup (Quasar)

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:8080`

## Testing Push Notifications

1. **Subscribe to Push Notifications**
   - Click the "Subscribe" button in the app
   - Grant permission when prompted by the browser

2. **Send a Test Notification**
   - Enter a title and message
   - Click "Send Notification"
   - You should receive a notification on your device

3. **Check Subscription Status**
   - The app shows your current subscription status
   - You can unsubscribe at any time

## API Endpoints

### Backend API (FastAPI)

- `GET /` - API information
- `GET /api/vapid-public-key` - Get VAPID public key
- `POST /api/subscribe` - Subscribe to push notifications
- `POST /api/unsubscribe` - Unsubscribe from push notifications
- `POST /api/send` - Send notification to specific subscription
- `POST /api/broadcast` - Send notification to all subscriptions
- `GET /api/subscriptions` - Get all active subscriptions

## Project Structure

```
ios-push-notification/
├── frontend/                # Quasar frontend
│   ├── public/             # Static assets
│   ├── src/                # Source code
│   │   ├── composables/    # Vue composables
│   │   ├── css/            # Styles
│   │   ├── layouts/        # Layouts
│   │   ├── pages/          # Pages
│   │   └── routes/         # Routes
│   ├── src-pwa/            # PWA files
│   │   └── sw.js           # Service worker
│   ├── package.json
│   └── quasar.config.js
│
└── backend/                # FastAPI backend
    ├── main.py             # FastAPI app
    ├── push_service.py     # Push notification service
    ├── requirements.txt    # Python dependencies
    └── .env.example        # Environment variables template
```

## APNs Configuration (For Native iOS App)

If you want to build a native iOS app with Capacitor:

### 1. Create an App ID in Apple Developer Portal

1. Go to [Apple Developer](https://developer.apple.com/)
2. Navigate to Certificates, Identifiers & Profiles
3. Create a new App ID with Push Notifications capability

### 2. Configure Push Notifications

1. Go to Keys section and create a new APNs Authentication Key
2. Download the `.p8` key file (can only be downloaded once!)
3. Save the Key ID and Team ID

### 3. Configure Backend for APNs

Add these dependencies to `backend/requirements.txt`:
```
apns2==0.5.0
```

Create a new endpoint in `backend/main.py`:
```python
from apns2.client import APNsClient
from apns2.payload import Payload

@app.post("/api/send-ios")
async def send_ios_notification(device_token: str, title: str, body: str):
    # Use your .p8 key file
    client = APNsClient(
        key_file="path/to/key.p8",
        key_id="YOUR_KEY_ID",
        team_id="YOUR_TEAM_ID",
        topic="YOUR_BUNDLE_ID",
        use_sandbox=True
    )

    payload = Payload(alert={"title": title, "body": body})
    client.send_notification(device_token, payload)

    return {"status": "success"}
```

### 4. Configure iOS App with Capacitor

1. In `ios/App/App/capacitor.config.json`:
```json
{
  "ios": {
    "scheme": "YourAppScheme"
  }
}
```

2. Register for push notifications in your iOS app code (see [Capacitor Push Notifications docs](https://capacitorjs.com/docs/apis/push-notifications))

## Production Deployment

### Frontend

Build for production:
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/spa`.

### Backend

Run with a production ASGI server:
```bash
cd backend
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## Troubleshooting

### Notifications not received

1. Check browser console for errors
2. Verify Service Worker is registered
3. Make sure you granted notification permissions
4. Check backend logs for VAPID key errors

### VAPID errors

1. Clear `.env` file and let the server generate new keys
2. Save the displayed keys to `.env` for persistence
3. Make sure frontend gets the public key from `/api/vapid-public-key`

### Service Worker issues

1. Unregister old service workers in browser DevTools
2. Clear site data and refresh
3. Check `src-pwa/sw.js` is being used

## Additional Resources

- [Quasar Framework](https://quasar.dev/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Web Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [Web Push Libraries](https://webpush.dev/)
- [Capacitor](https://capacitorjs.com/)
- [Apple Push Notification Service](https://developer.apple.com/notifications/)

## License

MIT

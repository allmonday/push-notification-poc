from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import json
import os
from dotenv import load_dotenv

from push_service import PushNotificationService

load_dotenv()

app = FastAPI(title="Push Notification API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize push service
push_service = PushNotificationService()


class SubscriptionModel(BaseModel):
    subscription: Dict[str, Any]


class NotificationModel(BaseModel):
    title: str
    body: str


@app.get("/")
async def root():
    return {
        "message": "Push Notification API",
        "endpoints": {
            "vapid_public_key": "/api/vapid-public-key",
            "subscribe": "/api/subscribe",
            "unsubscribe": "/api/unsubscribe",
            "send": "/api/send",
            "subscriptions": "/api/subscriptions",
        },
    }


@app.get("/api/vapid-public-key")
async def get_vapid_public_key():
    """Get VAPID public key for client-side subscription"""
    return {"publicKey": push_service.get_vapid_public_key()}


@app.post("/api/subscribe")
async def subscribe(data: SubscriptionModel):
    """Subscribe a client to push notifications"""
    try:
        subscription_data = data.subscription
        endpoint = subscription_data.get("endpoint", "")

        # Save subscription
        push_service.add_subscription(endpoint, subscription_data)

        return {
            "status": "success",
            "message": "Successfully subscribed",
            "endpoint": endpoint,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/unsubscribe")
async def unsubscribe(data: SubscriptionModel):
    """Unsubscribe a client from push notifications"""
    try:
        subscription_data = data.subscription
        endpoint = subscription_data.get("endpoint", "")

        # Remove subscription
        push_service.remove_subscription(endpoint)

        return {"status": "success", "message": "Successfully unsubscribed"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/send")
async def send_notification(data: NotificationModel):
    """Send a push notification to a specific subscription"""
    try:
        subscription_data = data.subscription
        title = data.title
        body = data.body

        print(f"Received send request:")
        print(f"  Title type: {type(title)}, value: {title}")
        print(f"  Body type: {type(body)}, value: {body}")
        print(f"  Subscription keys: {subscription_data.keys() if isinstance(subscription_data, dict) else 'Not a dict'}")

        # Send notification
        result = push_service.send_notification(
            subscription_data, title, body
        )

        return {
            "status": "success",
            "message": "Notification sent successfully",
            "result": result,
        }
    except Exception as e:
        print(f"Error in send_notification: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/subscriptions")
async def get_subscriptions():
    """Get all active subscriptions"""
    subscriptions = push_service.get_all_subscriptions()
    return {
        "count": len(subscriptions),
        "subscriptions": list(subscriptions.keys()),
    }


@app.post("/api/broadcast")
async def broadcast(data: NotificationModel):
    """Send a push notification to all active subscriptions"""
    try:
        title = data.title
        body = data.body

        results = push_service.broadcast_notification(title, body)

        return {
            "status": "success",
            "message": f"Broadcast sent to {len(results)} subscriptions",
            "results": results,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))

    uvicorn.run(app, host=host, port=port)

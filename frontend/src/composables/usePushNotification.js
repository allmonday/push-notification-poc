import { ref, onMounted } from 'vue'
import axios from 'axios'

const API_URL = '/api'

export function usePushNotification() {
  const isSupported = ref('serviceWorker' in navigator && 'PushManager' in window)
  const subscription = ref(null)
  const sending = ref(false)
  const lastResponse = ref(null)
  let swRegistration = null

  // Convert base64 string to Uint8Array
  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  // Register service worker and subscribe
  async function subscribe() {
    try {
      // Get VAPID public key from server
      const vapidResponse = await axios.get(`${API_URL}/vapid-public-key`)
      const vapidPublicKey = vapidResponse.data.publicKey

      // Register service worker
      swRegistration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker registered')

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready
      console.log('Service Worker is ready')

      // Get the ready registration
      const readySW = await navigator.serviceWorker.getRegistration()

      // Subscribe to push notifications
      const subscriptionObject = await readySW.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      })

      // Send subscription to server
      await axios.post(`${API_URL}/subscribe`, {
        subscription: subscriptionObject,
      })

      subscription.value = subscriptionObject
      console.log('Successfully subscribed to push notifications')
      lastResponse.value = JSON.stringify(subscriptionObject, null, 2)
    } catch (error) {
      console.error('Failed to subscribe:', error)
      lastResponse.value = `Error: ${error.message}`
      throw error
    }
  }

  // Unsubscribe from push notifications
  async function unsubscribe() {
    try {
      if (subscription.value) {
        // Send unsubscribe request to server
        await axios.post(`${API_URL}/unsubscribe`, {
          subscription: subscription.value,
        })

        // Unsubscribe locally
        await subscription.value.unsubscribe()
        subscription.value = null
        console.log('Successfully unsubscribed')
        lastResponse.value = 'Unsubscribed successfully'
      }
    } catch (error) {
      console.error('Failed to unsubscribe:', error)
      lastResponse.value = `Error: ${error.message}`
      throw error
    }
  }

  // Send push notification
  async function sendNotification(title, body) {
    try {
      sending.value = true

      // Get current subscription from Push Manager
      const swReg = await navigator.serviceWorker.getRegistration()
      if (!swReg) {
        throw new Error('No service worker registration found')
      }

      const currentSubscription = await swReg.pushManager.getSubscription()
      if (!currentSubscription) {
        throw new Error('No active subscription found. Please subscribe first.')
      }

      const response = await axios.post(`${API_URL}/send`, {
        subscription: currentSubscription.toJSON(),
        title,
        body,
      })
      lastResponse.value = JSON.stringify(response.data, null, 2)
      console.log('Notification sent:', response.data)
    } catch (error) {
      console.error('Failed to send notification:', error)
      lastResponse.value = `Error: ${error.response?.data?.detail || error.message}`
      throw error
    } finally {
      sending.value = false
    }
  }

  // Check existing subscription on mount
  onMounted(async () => {
    if (isSupported.value) {
      try {
        swRegistration = await navigator.serviceWorker.getRegistration()
        if (swRegistration) {
          const existingSubscription =
            await swRegistration.pushManager.getSubscription()
          if (existingSubscription) {
            subscription.value = existingSubscription
          }
        }
      } catch (error) {
        console.error('Failed to check existing subscription:', error)
      }
    }
  })

  return {
    isSupported,
    subscription,
    subscribe,
    unsubscribe,
    sendNotification,
    sending,
    lastResponse,
  }
}

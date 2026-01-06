/**
 * Custom Service Worker for Push Notifications
 * This file will be used by Quasar's PWA mode
 */

// Listen for push notifications
self.addEventListener('push', function(event) {
  console.log('Push notification received:', event)

  let notificationData = {
    title: 'New Notification',
    body: 'You have a new notification',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-128x128.png',
  }

  try {
    if (event.data) {
      const data = event.data.json()
      notificationData = {
        ...notificationData,
        ...data,
      }
    }
  } catch (error) {
    console.error('Error parsing push data:', error)
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      vibrate: [200, 100, 200],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: 1,
      },
    })
  )
})

// Handle notification click
self.addEventListener('notificationclick', function(event) {
  console.log('Notification clicked:', event)

  event.notification.close()

  event.waitUntil(
    clients.openWindow('/').then((client) => {
      // Focus the window if already open
      if (client) {
        client.focus()
      }
      return client
    })
  )
})

// Handle service worker installation
self.addEventListener('install', function(event) {
  console.log('Service Worker installing...')
  self.skipWaiting()
})

// Handle service worker activation
self.addEventListener('activate', function(event) {
  console.log('Service Worker activating...')
  event.waitUntil(self.clients.claim())
})

// Fetch event handling (for offline support)
self.addEventListener('fetch', function(event) {
  // Basic passthrough for now
  // You can add offline caching strategies here
})

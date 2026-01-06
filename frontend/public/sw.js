// Custom Service Worker for Push Notifications

// Listen for push notifications
self.addEventListener('push', function(event) {
  console.log('Push notification received:', event)

  let notificationData = {
    title: 'New Notification',
    body: 'You have a new notification',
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
      vibrate: [200, 100, 200],
    })
  )
})

// Handle notification click
self.addEventListener('notificationclick', function(event) {
  console.log('Notification clicked:', event)

  event.notification.close()

  event.waitUntil(
    clients.openWindow('/')
  )
})

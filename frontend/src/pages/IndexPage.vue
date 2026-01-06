<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md">Push Notification Test</div>

    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-subtitle1">Subscription Status</div>
      </q-card-section>

      <q-card-section>
        <div v-if="!isSupported" class="text-negative">
          Push notifications are not supported in this browser.
        </div>

        <div v-else>
          <div v-if="subscription">
            <q-icon name="check_circle" color="positive" size="md" />
            <span class="q-ml-sm text-positive">Subscribed</span>
            <q-btn
              flat
              color="negative"
              label="Unsubscribe"
              @click="unsubscribe"
              class="q-ml-md"
            />
          </div>

          <div v-else>
            <q-icon name="cancel" color="grey" size="md" />
            <span class="q-ml-sm">Not subscribed</span>
            <q-btn
              flat
              color="primary"
              label="Subscribe"
              @click="subscribe"
              class="q-ml-md"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-subtitle1">Send Test Notification</div>
      </q-card-section>

      <q-card-section>
        <q-input
          v-model="notificationTitle"
          label="Title"
          outlined
          class="q-mb-md"
        />

        <q-input
          v-model="notificationBody"
          label="Body"
          outlined
          type="textarea"
          class="q-mb-md"
        />

        <q-btn
          color="primary"
          label="Send Notification"
          @click="sendNotification(notificationTitle, notificationBody)"
          :loading="sending"
          :disable="!subscription"
        />
      </q-card-section>
    </q-card>

    <q-card v-if="lastResponse" class="q-mb-md">
      <q-card-section>
        <div class="text-subtitle1">Last Response</div>
      </q-card-section>

      <q-card-section>
        <pre class="bg-grey-3 q-pa-sm">{{ lastResponse }}</pre>
      </q-card-section>
    </q-card>

    <q-banner class="bg-warning text-white q-mb-md">
      <template v-slot:avatar>
        <q-icon name="warning" />
      </template>
      <strong>iOS Limitation:</strong> Web Push is not fully supported on iOS
      Safari. For testing iOS push notifications, consider using Capacitor to
      build a native iOS app instead.
    </q-banner>

    <q-card>
      <q-card-section>
        <div class="text-subtitle1">Browser Compatibility</div>
      </q-card-section>

      <q-card-section>
        <q-list>
          <q-item>
            <q-item-section avatar>
              <q-icon name="check_circle" color="positive" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Chrome (Desktop)</q-item-label>
              <q-item-label caption>Full support</q-item-label>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section avatar>
              <q-icon name="check_circle" color="positive" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Firefox (Desktop)</q-item-label>
              <q-item-label caption>Full support</q-item-label>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section avatar>
              <q-icon name="check_circle" color="positive" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Chrome (Android)</q-item-label>
              <q-item-label caption>Full support</q-item-label>
            </q-item-section>
          </q-item>

          <q-item>
            <q-item-section avatar>
              <q-icon name="warning" color="warning" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Safari (iOS)</q-item-label>
              <q-item-label caption>Very limited support</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { usePushNotification } from 'src/composables/usePushNotification'

const {
  isSupported,
  subscription,
  subscribe,
  unsubscribe,
  sendNotification,
  sending,
  lastResponse,
} = usePushNotification()

const notificationTitle = ref('Test Notification')
const notificationBody = ref('This is a test push notification from Quasar POC')

onMounted(() => {
  console.log('IndexPage mounted')
})
</script>

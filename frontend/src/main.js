import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Quasar } from 'quasar'
import iconSet from 'quasar/icon-set/material-icons'

import App from './App.vue'
import router from './routes/routes'

import './css/app.scss'

const app = createApp(App)

app.use(Quasar, {
  plugins: {},
  iconSet: iconSet,
})

app.use(createPinia())
app.use(router)

app.mount('#app')

<template>
  <div class="login-page">
    <div class="login-card">
      <h1>uTasks</h1>
      <p class="subtitle">Login or create your user</p>

      <input
        v-model="username"
        type="text"
        placeholder="Enter username"
        @keyup.enter="createUser"
      />

      <div class="buttons">
        <button @click="createUser" :disabled="loading">
          {{ loading ? 'Loading...' : 'Create user' }}
        </button>
      </div>

      <p v-if="message" class="message success">{{ message }}</p>
      <p v-if="error" class="message error">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const API_URL = 'https://utasks-026af75f15a3.herokuapp.com'
const username = ref('')
const loading = ref(false)
const message = ref('')
const error = ref('')

async function createUser() {
  message.value = ''
  error.value = ''

  const cleanUsername = username.value.trim()

  if (!cleanUsername) {
    error.value = 'Username is required.'
    return
  }

  loading.value = true

  try {
    const response = await fetch(`${API_URL}/api/users/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: cleanUsername,
      }),
    })

    const text = await response.text()
    console.log('STATUS:', response.status)
    console.log('RESPONSE TEXT:', text)

    if (response.ok) {
      const result = JSON.parse(text)

      localStorage.setItem('username', result.data.username)
      localStorage.setItem('userId', result.data.id)

      const savedUsers =
        JSON.parse(localStorage.getItem('savedUsers') || '{}')

      savedUsers[result.data.username] = result.data.id
      localStorage.setItem('savedUsers', JSON.stringify(savedUsers))

      message.value = 'User created successfully.'
      router.push('/boards')
      return
    }

    if (response.status === 409) {
      const savedUsers =
        JSON.parse(localStorage.getItem('savedUsers') || '{}')

      const existingUserId = savedUsers[cleanUsername]

      if (existingUserId) {
        localStorage.setItem('username', cleanUsername)
        localStorage.setItem('userId', existingUserId)

        message.value = 'User logged in successfully.'
        router.push('/boards')
        return
      }

      error.value =
        'This username already exists in the API, but was not created in this browser before.'
      return
    }

    error.value = `Error ${response.status}: ${text}`
  } catch (err) {
    console.error('FETCH ERROR:', err)
    error.value = `Fetch error: ${err.message}`
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;

  background:
    radial-gradient(circle at 20% 30%, #4f46e5, transparent 40%),
    radial-gradient(circle at 80% 70%, #9333ea, transparent 40%),
    radial-gradient(circle at 50% 90%, #0ea5e9, transparent 40%),
    linear-gradient(135deg, #0f172a, #1e293b);

  font-family: system-ui, -apple-system, sans-serif;
}

.login-card {
  background: rgba(255,255,255,0.9);
  backdrop-filter: blur(10px);
  padding: 32px;
  border-radius: 14px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.25);
  width: 320px;
  text-align: center;
}

h1 {
  margin: 0 0 8px;
  color: #172b4d;
}

.subtitle {
  margin-bottom: 20px;
  color: #5e6c84;
  font-size: 14px;
}

input {
  width: 100%;
  padding: 12px;
  margin-bottom: 16px;
  border: 1px solid #dfe1e6;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
}

.buttons {
  display: flex;
  justify-content: center;
}

button {
  background: #0052cc;
  color: white;
  border: none;
  padding: 12px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.message {
  margin-top: 14px;
  font-size: 14px;
}

.success {
  color: #1f845a;
}

.error {
  color: #c9372c;
}
</style>

<template>
  <div class="boards-page">
    <div class="boards-header">
      <div>
        <h1>Boards</h1>
        <p v-if="username">Welcome, {{ username }}</p>
        <p v-else>User logged in successfully.</p>
      </div>

      <button class="logout-button" @click="logout">Logout</button>
    </div>

    <div class="boards-content">
      <div class="create-board">
        <input
          v-model="newBoardName"
          placeholder="Enter board name"
          @keyup.enter="createBoard"
        />

        <button @click="createBoard">
          Create Board
        </button>
      </div>

      <p v-if="loading">Loading boards...</p>
      <p v-else-if="error" class="error">{{ error }}</p>
      <p v-else-if="boards.length === 0">No boards yet.</p>

      <div v-else class="boards-grid">
        <div
          v-for="board in boards"
          :key="board.id"
          class="board-card"
          @click="openBoard(board)"
        >
          <h3>{{ board.name }}</h3>
          <p>ID: {{ board.id }}</p>
          <div class="board-actions">
            <button
              class="edit-board"
              @click.stop="editBoard(board)"
            >
              Edit
            </button>

            <button
              class="delete-board"
              @click.stop="deleteBoard(board.id)"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const API_URL = 'https://utasks-026af75f15a3.herokuapp.com'
const router = useRouter()

const boards = ref([])
const loading = ref(false)
const error = ref('')
const username = ref(localStorage.getItem('username') || '')
const userId = localStorage.getItem('userId')
const newBoardName = ref('')

function logout() {
  localStorage.removeItem('userId')
  localStorage.removeItem('username')
  router.push('/')
}

function openBoard(board) {
  router.push(`/boards/${board.id}?name=${encodeURIComponent(board.name)}`)
}

async function loadBoards() {
  if (!userId) {
    error.value = 'No user found. Please login again.'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/boards/user/${userId}`)
    const text = await response.text()

    console.log('BOARDS STATUS:', response.status)
    console.log('BOARDS RESPONSE:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    const result = JSON.parse(text)
    boards.value = result.data || []
  } catch (err) {
    console.error('LOAD BOARDS ERROR:', err)
    error.value = `Fetch error: ${err.message}`
  } finally {
    loading.value = false
  }
}

async function deleteBoard(boardId) {
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/boards/${boardId}`, {
      method: 'DELETE',
    })

    const text = await response.text()
    console.log('DELETE BOARD:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadBoards()
  } catch (err) {
    error.value = err.message
  }
}
async function editBoard(board) {
  const newName = prompt('Enter new board name:', board.name)

  if (!newName || !newName.trim()) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/boards/${board.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: newName.trim(),
        userId: userId,
      }),
    })

    const text = await response.text()
    console.log('EDIT BOARD:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadBoards()
  } catch (err) {
    error.value = err.message
  }
}

async function createBoard() {
  const name = newBoardName.value.trim()

  if (!name) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/boards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name,
        userId: userId,
      }),
    })

    const text = await response.text()
    console.log('CREATE BOARD:', text)

    if (!response.ok) {
      error.value = text
      return
    }

    newBoardName.value = ''
    loadBoards()
  } catch (err) {
    error.value = err.message
  }
}

onMounted(() => {
  loadBoards()
})
</script>

<style scoped>
.boards-page {
  min-height: 100vh;
  padding: 40px;
  box-sizing: border-box;
}

.boards-header {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 24px;
  border-radius: 18px;
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

h1 {
  margin: 0 0 8px;
  color: #f8fafc;
}

p {
  margin: 0;
  color: #cbd5e1;
}

.boards-content {
  margin-top: 24px;
}

.create-board {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.create-board input {
  padding: 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.08);
  color: white;
  outline: none;
}

.create-board input::placeholder {
  color: #cbd5e1;
}

.create-board button {
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
}

.boards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 18px;
}

.board-card {
  background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.07));
  border: 1px solid rgba(255,255,255,0.08);
  backdrop-filter: blur(10px);
  padding: 20px;
  border-radius: 18px;
  box-shadow: 0 18px 35px rgba(0, 0, 0, 0.22);
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.board-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 22px 40px rgba(0, 0, 0, 0.28);
}

.board-card h3 {
  margin: 0 0 10px;
  color: #f8fafc;
}

.board-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.edit-board {
  background: #2563eb;
  color: white;
  border: none;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
}

.delete-board,
.logout-button {
  background: #ea580c;
  color: white;
  border: none;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
}

.error {
  color: #fca5a5;
}
</style>

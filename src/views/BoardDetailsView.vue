<template>
  <div class="board-details-page">
    <div class="board-header">
      <div>
        <h1>{{ boardName || 'Board' }}</h1>
        <p>Board ID: {{ boardId }}</p>
      </div>

      <button class="back-button" @click="goBack">Back to boards</button>
    </div>

    <div class="create-list">
      <input
        v-model="newListName"
        placeholder="Enter list name"
        @keyup.enter="createList"
      />
      <button @click="createList">Create List</button>
    </div>

    <p v-if="loading">Loading lists...</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="lists.length === 0">No lists yet.</p>

    <div v-else class="lists-grid">
      <div
        v-for="list in listPreviewOrder"
        :key="list.id"
        class="list-card"
        :class="{ 'list-drop-active': dragOverTargetList === list.id }"
        @dragover.prevent="onListDragOver(list.id)"
        @dragleave="onListDragLeave"
        @drop="onListDrop(list.id)"
      >
        <div
          class="list-drag-handle"
          draggable="true"
          @dragstart="dragListStart(list.id)"
        >
          ⠿ Move list
        </div>

        <h3>{{ list.name }}</h3>
        <div class="sort-cards">
          <label>Sort cards:</label>
          <select v-model="sortOption[list.id]" @change="sortCards(list.id)">
            <option value="priority">Priority</option>
            <option value="dueDate">Due date</option>
            <option value="title">Title</option>
          </select>
        </div>
        <p>ID: {{ list.id }}</p>

        <div class="list-actions">
          <button class="edit-list" @click="editList(list)">
            Edit List
          </button>

          <button class="delete-list" @click="deleteList(list.id)">
            Delete List
          </button>
        </div>

        <div class="create-card">
          <input
            v-model="newCardNames[list.id]"
            placeholder="Enter card title"
            @keyup.enter="createCard(list.id)"
          />
          <button @click="createCard(list.id)">Add Card</button>
        </div>

       <div class="cards-container">

         <p v-if="cardsByList[list.id]?.length === 0">No cards yet.</p>

         <div
           v-for="card in cardsByList[list.id] || []"
           :key="card.id"
           class="card-item"
           draggable="true"
           @dragstart="dragStart(card, list.id)"
         >
           <strong>{{ card.title }}</strong>
           <p>ID: {{ card.id }}</p>

           <button
             class="delete-card"
             @click="deleteCard(card.id, list.id)"
           >
             Delete
           </button>

           <button
             class="edit-card"
             @click="editCard(card, list.id)"
           >
             Edit
           </button>
         </div>

         <!-- DROP ZONE -->
         <div
           class="drop-zone"
           :class="{ active: dragOverList === list.id }"
           @dragover.prevent.stop="dragOverList = list.id"
           @dragleave="dragOverList = null"
           @drop.stop="dropCard(list.id)"
         >
           Drop here
         </div>

       </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const API_URL = 'https://utasks-026af75f15a3.herokuapp.com'

const route = useRoute()
const router = useRouter()

const boardId = route.params.boardId
const boardName = route.query.name || ''

const lists = ref([])
const cardsByList = ref({})
const newCardNames = ref({})
const loading = ref(false)
const error = ref('')
const newListName = ref('')
const sortOption = ref({})
const draggedCard = ref(null)
const sourceListId = ref(null)
const dragOverList = ref(null)
const draggedListId = ref(null)
const listPreviewOrder = ref([])
const dragOverTargetList = ref(null)

function goBack() {
  router.push('/boards')
}

function dragStart(card, listId) {
  console.log('DRAG START CARD:', card.title, 'from', listId)
  draggedListId.value = null
  dragOverTargetList.value = null
  draggedCard.value = card
  sourceListId.value = listId
}

function dragListStart(listId) {
  console.log('DRAG START LIST:', listId)
  draggedCard.value = null
  sourceListId.value = null
  dragOverList.value = null
  draggedListId.value = listId
  listPreviewOrder.value = [...lists.value]
}

function onListDragOver(targetListId) {
  if (!draggedListId.value) return
  previewListMove(targetListId)
}

function onListDragLeave() {
  if (!draggedListId.value) return
  dragOverTargetList.value = null
}

function onListDrop(targetListId) {
  if (!draggedListId.value) return
  handleListDrop(targetListId)
}

function dropList(targetListId) {
  if (!draggedListId.value) return

  lists.value = [...listPreviewOrder.value]
  draggedListId.value = null
}

function sortCards(listId) {
  const cards = cardsByList.value[listId] || []
  const option = sortOption.value[listId]

  if (!option) return

  cards.sort((a, b) => {
    if (option === 'priority') {
      return (a.priority || 0) - (b.priority || 0)
    }

    if (option === 'dueDate') {
      return new Date(a.dueDate) - new Date(b.dueDate)
    }

    if (option === 'title') {
      return a.title.localeCompare(b.title)
    }

    return 0
  })

  cardsByList.value[listId] = [...cards]
}

async function dropCard(targetListId) {
  console.log('DROP on list:', targetListId)

  if (!draggedCard.value || !sourceListId.value) return

  if (sourceListId.value === targetListId) {
    draggedCard.value = null
    sourceListId.value = null
    return
  }

  const card = draggedCard.value
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/cards/${card.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: card.title,
        description: card.description || 'Simple card',
        dueDate: card.dueDate || new Date().toISOString(),
        priority: card.priority || 1,
        isCompleted: card.isCompleted ?? false,
        listId: targetListId,
      }),
    })

    const text = await response.text()
    console.log('DROP RESPONSE:', response.status, text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    await loadCardsForList(sourceListId.value)
    await loadCardsForList(targetListId)
  } catch (err) {
    console.error('DROP ERROR:', err)
    error.value = `Fetch error: ${err.message}`
  }

  draggedCard.value = null
  sourceListId.value = null
}

function handleListDrop(listId) {
  dropList(listId)
  dragOverTargetList.value = null
}

async function loadCardsForList(listId) {
  try {
    const response = await fetch(`${API_URL}/api/cards/list/${listId}`)
    const text = await response.text()

    console.log('CARDS STATUS:', response.status)
    console.log('CARDS RESPONSE:', text)

    if (!response.ok) {
      cardsByList.value[listId] = []
      return
    }

    const result = JSON.parse(text)
    cardsByList.value[listId] = result.data || []

    if (!sortOption.value[listId]) {
      sortOption.value[listId] = 'priority'
    }

    sortCards(listId)
  } catch (err) {
    cardsByList.value[listId] = []
  }
}

async function loadLists() {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/lists/board/${boardId}`)
    const text = await response.text()

    console.log('LISTS STATUS:', response.status)
    console.log('LISTS RESPONSE:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    const result = JSON.parse(text)
    lists.value = result.data || []
    listPreviewOrder.value = [...lists.value]

    for (const list of lists.value) {
      await loadCardsForList(list.id)
    }
  } catch (err) {
    error.value = `Fetch error: ${err.message}`
  } finally {
    loading.value = false
  }
}

function previewListMove(targetListId) {
  dragOverTargetList.value = targetListId

  if (!draggedListId.value) return
  if (draggedListId.value === targetListId) return

  const currentLists = [...listPreviewOrder.value]

  const draggedIndex = currentLists.findIndex(
    (list) => list.id === draggedListId.value
  )
  const targetIndex = currentLists.findIndex(
    (list) => list.id === targetListId
  )

  if (draggedIndex === -1 || targetIndex === -1) return

  const [draggedList] = currentLists.splice(draggedIndex, 1)
  currentLists.splice(targetIndex, 0, draggedList)

  listPreviewOrder.value = currentLists
}

async function editList(list) {
  const newName = prompt('Enter new list name:', list.name)

  if (!newName || !newName.trim()) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/lists/${list.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: newName.trim(),
        boardId: boardId,
      }),
    })

    const text = await response.text()
    console.log('EDIT LIST:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadLists()
  } catch (err) {
    error.value = err.message
  }
}

async function editCard(card, listId) {
  const newTitle = prompt('Enter new card title:', card.title)

  if (!newTitle || !newTitle.trim()) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/cards/${card.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: newTitle.trim(),
        description: card.description || 'Simple card',
        dueDate: card.dueDate || new Date().toISOString(),
        priority: card.priority || 1,
        isCompleted: card.isCompleted ?? false,
        listId: listId,
      }),
    })

    const text = await response.text()
    console.log('EDIT CARD:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadCardsForList(listId)
  } catch (err) {
    error.value = `Fetch error: ${err.message}`
  }
}
async function deleteList(listId) {
  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/lists/${listId}`, {
      method: 'DELETE',
    })

    const text = await response.text()
    console.log('DELETE LIST:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadLists()
  } catch (err) {
    error.value = err.message
  }
}

async function createList() {
  const name = newListName.value.trim()

  if (!name) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/lists`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        boardId,
      }),
    })

    const text = await response.text()
    console.log('CREATE LIST:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    newListName.value = ''
    loadLists()
  } catch (err) {
    error.value = `Fetch error: ${err.message}`
  }
}

async function deleteCard(cardId, listId) {
error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/cards/${cardId}`, {
      method: 'DELETE'
    })

    const text = await response.text()
    console.log("DELETE CARD:", text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    loadCardsForList(listId)

  } catch (err) {
    error.value = err.message
  }
}

async function createCard(listId) {
  const title = (newCardNames.value[listId] || '').trim()

  if (!title) return

  error.value = ''

  try {
    const response = await fetch(`${API_URL}/api/cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title,
        description: 'Simple card',
        dueDate: new Date().toISOString(),
        priority: 1,
        listId: listId,
      }),
    })

    const text = await response.text()
    console.log('CREATE CARD:', text)

    if (!response.ok) {
      error.value = `Error ${response.status}: ${text}`
      return
    }

    newCardNames.value[listId] = ''
    loadCardsForList(listId)
  } catch (err) {
    error.value = `Fetch error: ${err.message}`
  }
}

onMounted(() => {
  loadLists()
})
</script>

<style scoped>
.board-details-page {
  min-height: 100vh;
  padding: 40px;
  box-sizing: border-box;
}

.board-header {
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

.create-list {
  display: flex;
  gap: 10px;
  margin-top: 24px;
  margin-bottom: 24px;
}

.create-list input,
.create-card input {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.12);
  background: rgba(255,255,255,0.08);
  color: white;
  outline: none;
}

.create-list input::placeholder,
.create-card input::placeholder {
  color: #cbd5e1;
}

.create-list button,
.create-card button,
.back-button {
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: white;
  border: none;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
}

.lists-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
  align-items: start;
}

.list-card {
  background: linear-gradient(180deg, rgba(30,41,59,0.92), rgba(15,23,42,0.9));
  border: 1px solid rgba(255,255,255,0.08);
  padding: 20px;
  border-radius: 18px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.28);
}

.list-card h3 {
  margin: 0 0 10px;
  color: #f8fafc;
}

.list-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  margin-bottom: 10px;
}

.edit-list,
.edit-card {
  background: #2563eb;
  color: white;
  border: none;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
}

.delete-card,
.delete-list {
  background: #ea580c;
  color: white;
  border: none;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
}

.create-card {
  display: flex;
  gap: 8px;
  margin-top: 14px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.card-item {
  background: linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.06));
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 14px;
  padding: 12px;
  margin-top: 10px;
  box-shadow: 0 12px 24px rgba(0,0,0,0.18);
}

.card-item strong {
  color: #f8fafc;
}

.sort-cards {
  margin-top: 8px;
  margin-bottom: 10px;
  display: flex;
  gap: 6px;
  align-items: center;
  color: #cbd5e1;
}

.sort-cards select {
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.1);
  background: #1e293b;
  color: #f8fafc;
  outline: none;
}

.sort-cards select option {
  background: #1e293b;
  color: #f8fafc;
}

.list-drop-active {
  outline: 2px dashed #60a5fa;
  background: linear-gradient(180deg, rgba(37,99,235,0.2), rgba(15,23,42,0.92));
}

.drop-zone {
  margin-top: 12px;
  padding: 12px;
  text-align: center;
  border-radius: 10px;
  border: 2px dashed transparent;
  color: #94a3b8;
  font-size: 13px;
  transition: all 0.2s ease;
}

.drop-zone.active {
  border-color: #60a5fa;
  background: rgba(37,99,235,0.14);
  color: #bfdbfe;
}

.list-drag-handle {
  display: inline-block;
  margin-bottom: 10px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(37,99,235,0.14);
  color: #93c5fd;
  font-size: 13px;
  cursor: grab;
  user-select: none;
}

.list-drag-handle:active {
  cursor: grabbing;
}

.error {
  color: #fca5a5;
}
</style>

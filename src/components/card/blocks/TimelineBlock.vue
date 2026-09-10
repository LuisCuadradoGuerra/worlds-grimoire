<script setup lang="ts">
import { ref } from 'vue';
import type { CardBlock, TimelineItem } from '../../../stores/worldStore';

const props = defineProps<{
  block: CardBlock;
  cardId: string;
}>();

const emit = defineEmits<{
  (e: 'update', data: any, title?: string): void;
  (e: 'delete'): void;
}>();

const isEditingTitle = ref(false);
const titleInput = ref(props.block.title);
const showAddModal = ref(false);
const newDate = ref('');
const newTitle = ref('');
const newDescription = ref('');

const saveTitle = () => {
  isEditingTitle.value = false;
  if (titleInput.value.trim() !== props.block.title) {
    emit('update', props.block.data, titleInput.value.trim());
  }
};

const events = ref<TimelineItem[]>(props.block.data?.events || []);

const addEvent = () => {
  if (!newTitle.value.trim()) return;
  const item: TimelineItem = {
    id: 'ev-' + Date.now(),
    date: newDate.value.trim() || 'Fecha desconocida',
    title: newTitle.value.trim(),
    description: newDescription.value.trim()
  };
  events.value.push(item);
  emit('update', { events: events.value });
  newDate.value = '';
  newTitle.value = '';
  newDescription.value = '';
  showAddModal.value = false;
};

const removeEvent = (id: string) => {
  events.value = events.value.filter(e => e.id !== id);
  emit('update', { events: events.value });
};
</script>

<template>
  <div class="card-modular-block timeline-block">
    <div class="block-header">
      <div class="block-header-left">
        <span class="block-type-icon">⏳</span>
        <input
          v-if="isEditingTitle"
          v-model="titleInput"
          type="text"
          class="block-title-input"
          @blur="saveTitle"
          @keyup.enter="saveTitle"
          autofocus
        />
        <h4 v-else class="block-title" @click="isEditingTitle = true" title="Clic para editar título">
          {{ block.title || 'Cronograma' }}
          <span class="edit-hint-icon">✏️</span>
        </h4>
      </div>

      <div class="block-header-actions">
        <button 
          type="button" 
          class="block-action-btn" 
          @click="showAddModal = !showAddModal"
          title="Añadir hito al cronograma"
        >
          ➕ Evento
        </button>
        <button 
          type="button" 
          class="block-action-btn delete-btn" 
          @click="emit('delete')"
          title="Eliminar bloque"
        >
          🗑️
        </button>
      </div>
    </div>

    <!-- Formulario para agregar evento -->
    <div v-if="showAddModal" class="add-event-panel">
      <div class="panel-inputs">
        <input 
          v-model="newDate" 
          type="text" 
          class="event-input-date" 
          placeholder="Fecha / Época (ej: Año 410, 14 de Kythorn)..."
        />
        <input 
          v-model="newTitle" 
          type="text" 
          class="event-input-title" 
          placeholder="Título del suceso..."
        />
        <textarea 
          v-model="newDescription" 
          class="event-input-desc" 
          placeholder="Descripción del evento cronológico..."
          rows="2"
        ></textarea>
      </div>
      <div class="panel-actions">
        <button type="button" class="btn-cancel" @click="showAddModal = false">Cancelar</button>
        <button type="button" class="btn-confirm" @click="addEvent">Guardar hito</button>
      </div>
    </div>

    <div class="block-body">
      <div v-if="events.length === 0 && !showAddModal" class="empty-timeline-placeholder">
        <p>No hay eventos registrados en este cronograma.</p>
        <button type="button" class="btn-add-initial" @click="showAddModal = true">
          ➕ Añadir primer hito
        </button>
      </div>

      <div v-else class="timeline-container">
        <div v-for="event in events" :key="event.id" class="timeline-node">
          <div class="timeline-marker-track">
            <div class="timeline-marker-dot"></div>
            <div class="timeline-marker-line"></div>
          </div>
          <div class="timeline-content-card">
            <div class="timeline-content-header">
              <span class="timeline-date-badge">{{ event.date }}</span>
              <button 
                type="button" 
                class="timeline-delete-btn" 
                @click="removeEvent(event.id)"
                title="Eliminar este evento"
              >
                ×
              </button>
            </div>
            <h5 class="timeline-event-title">{{ event.title }}</h5>
            <p v-if="event.description" class="timeline-event-desc">{{ event.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-modular-block {
  background: var(--color-block-bg);
  border: 1px solid var(--color-block-border);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
  overflow: hidden;
  transition: border-color var(--transition-fast);
}

.card-modular-block:hover {
  border-color: var(--color-block-border-hover);
}

.block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.85rem;
  background: var(--color-surface-hover);
  border-bottom: 1px solid var(--color-block-border);
}

.block-header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.block-type-icon {
  font-size: 0.95rem;
  user-select: none;
}

.block-title {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--color-text-main);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.edit-hint-icon {
  font-size: 0.75rem;
  opacity: 0.3;
  transition: opacity var(--transition-fast);
}

.block-title:hover .edit-hint-icon {
  opacity: 0.9;
}

.block-title-input {
  background: var(--color-input-bg);
  border: 1px solid var(--color-primary);
  color: var(--color-text-main);
  font-size: 0.88rem;
  font-weight: 600;
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-sm);
  outline: none;
  font-family: inherit;
}

.block-header-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.block-action-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  transition: all var(--transition-fast);
}

.block-action-btn:hover {
  background: var(--color-surface);
  color: var(--color-text-main);
  border-color: var(--color-text-muted);
}

.block-action-btn.delete-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
}

.add-event-panel {
  padding: 0.75rem;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.panel-inputs {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.event-input-date, .event-input-title, .event-input-desc {
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  font-family: inherit;
  font-size: 0.82rem;
  padding: 0.35rem 0.5rem;
  border-radius: var(--radius-sm);
  outline: none;
}

.event-input-desc {
  resize: vertical;
}

.panel-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
}

.btn-cancel, .btn-confirm {
  font-size: 0.78rem;
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-family: inherit;
}

.btn-cancel {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
}

.btn-confirm {
  background: var(--color-primary);
  border: 1px solid var(--color-primary);
  color: #ffffff;
}

.block-body {
  padding: 0.85rem 0.75rem;
}

.empty-timeline-placeholder {
  text-align: center;
  padding: 1rem 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.btn-add-initial {
  background: var(--color-surface-hover);
  border: 1px dashed var(--color-border);
  color: var(--color-text-main);
  padding: 0.4rem 0.8rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 0.82rem;
  margin-top: 0.5rem;
  transition: all var(--transition-fast);
}

.btn-add-initial:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.timeline-container {
  display: flex;
  flex-direction: column;
}

.timeline-node {
  display: flex;
  gap: 0.75rem;
  position: relative;
}

.timeline-node:last-child .timeline-marker-line {
  display: none;
}

.timeline-marker-track {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 16px;
  flex-shrink: 0;
}

.timeline-marker-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary);
  box-shadow: 0 0 6px var(--color-primary-transparent);
  margin-top: 0.4rem;
  flex-shrink: 0;
}

.timeline-marker-line {
  width: 2px;
  background: var(--color-border);
  flex: 1;
  margin-top: 0.2rem;
}

.timeline-content-card {
  flex: 1;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.75rem;
  margin-bottom: 0.75rem;
}

.timeline-content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.timeline-date-badge {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-tag-text);
  background: var(--color-tag-bg);
  border: 1px solid var(--color-tag-border);
  padding: 0.1rem 0.4rem;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
}

.timeline-delete-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0 0.2rem;
}

.timeline-delete-btn:hover {
  color: #ef4444;
}

.timeline-event-title {
  margin: 0 0 0.25rem 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text-main);
}

.timeline-event-desc {
  margin: 0;
  font-size: 0.78rem;
  color: var(--color-text-muted);
  line-height: 1.4;
}
</style>

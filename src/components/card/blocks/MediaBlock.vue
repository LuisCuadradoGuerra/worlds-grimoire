<script setup lang="ts">
import { ref } from 'vue';
import type { CardBlock, MediaItem } from '../../../stores/worldStore';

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
const newMediaUrl = ref('');
const newMediaType = ref<'image' | 'video' | 'audio'>('image');
const newMediaCaption = ref('');

const saveTitle = () => {
  isEditingTitle.value = false;
  if (titleInput.value.trim() !== props.block.title) {
    emit('update', props.block.data, titleInput.value.trim());
  }
};

const items = ref<MediaItem[]>(props.block.data?.items || []);

const addMediaItem = () => {
  if (!newMediaUrl.value.trim()) return;
  const newItem: MediaItem = {
    id: 'm-' + Date.now(),
    type: newMediaType.value,
    url: newMediaUrl.value.trim(),
    caption: newMediaCaption.value.trim()
  };
  items.value.push(newItem);
  emit('update', { items: items.value });
  newMediaUrl.value = '';
  newMediaCaption.value = '';
  showAddModal.value = false;
};

const removeItem = (id: string) => {
  items.value = items.value.filter(item => item.id !== id);
  emit('update', { items: items.value });
};
</script>

<template>
  <div class="card-modular-block media-block">
    <div class="block-header">
      <div class="block-header-left">
        <span class="block-type-icon">🖼️</span>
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
          {{ block.title || 'Medios' }}
          <span class="edit-hint-icon">✏️</span>
        </h4>
      </div>

      <div class="block-header-actions">
        <button 
          type="button" 
          class="block-action-btn" 
          @click="showAddModal = !showAddModal"
          title="Añadir elemento multimedia"
        >
          ➕ Añadir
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

    <!-- Formulario para agregar medio -->
    <div v-if="showAddModal" class="add-media-panel">
      <div class="panel-inputs">
        <select v-model="newMediaType" class="media-type-select">
          <option value="image">Imagen</option>
          <option value="video">Vídeo</option>
          <option value="audio">Audio</option>
        </select>
        <input 
          v-model="newMediaUrl" 
          type="text" 
          class="media-url-input" 
          placeholder="URL del archivo o ruta pública (ej: /portraits/pirric.jpg)..."
        />
        <input 
          v-model="newMediaCaption" 
          type="text" 
          class="media-caption-input" 
          placeholder="Pie de foto / descripción..."
        />
      </div>
      <div class="panel-actions">
        <button type="button" class="btn-cancel" @click="showAddModal = false">Cancelar</button>
        <button type="button" class="btn-confirm" @click="addMediaItem">Guardar</button>
      </div>
    </div>

    <div class="block-body">
      <div v-if="items.length === 0 && !showAddModal" class="empty-media-placeholder">
        <p>No hay elementos multimedia adjuntos.</p>
        <button type="button" class="btn-add-initial" @click="showAddModal = true">
          ➕ Adjuntar imagen, vídeo o audio
        </button>
      </div>

      <div v-else class="media-grid">
        <div v-for="item in items" :key="item.id" class="media-item-card">
          <button 
            type="button" 
            class="media-item-delete-btn" 
            @click="removeItem(item.id)" 
            title="Eliminar este elemento"
          >
            ×
          </button>

          <div v-if="item.type === 'image'" class="media-preview-box">
            <img :src="item.url" :alt="item.caption || 'Imagen adjunta'" class="media-img" />
          </div>

          <div v-else-if="item.type === 'video'" class="media-preview-box video-placeholder">
            <span class="media-preview-icon">🎬</span>
            <span class="media-preview-url">{{ item.url }}</span>
          </div>

          <div v-else-if="item.type === 'audio'" class="media-preview-box audio-placeholder">
            <span class="media-preview-icon">🎵</span>
            <span class="media-preview-url">{{ item.url }}</span>
          </div>

          <div v-if="item.caption" class="media-caption-text">
            {{ item.caption }}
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

.add-media-panel {
  padding: 0.75rem;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.panel-inputs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.media-type-select, .media-url-input, .media-caption-input {
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  font-family: inherit;
  font-size: 0.82rem;
  padding: 0.35rem 0.5rem;
  border-radius: var(--radius-sm);
  outline: none;
}

.media-url-input {
  flex: 2;
  min-width: 180px;
}

.media-caption-input {
  flex: 1;
  min-width: 140px;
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
  padding: 0.75rem;
}

.empty-media-placeholder {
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

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0.75rem;
}

.media-item-card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.media-item-delete-btn {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  background: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  border: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  z-index: 2;
  transition: background var(--transition-fast);
}

.media-item-delete-btn:hover {
  background: #ef4444;
}

.media-preview-box {
  width: 100%;
  height: 110px;
  background: var(--color-bg-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-placeholder, .audio-placeholder {
  flex-direction: column;
  padding: 0.5rem;
  text-align: center;
  gap: 0.25rem;
}

.media-preview-icon {
  font-size: 1.5rem;
}

.media-preview-url {
  font-size: 0.68rem;
  color: var(--color-text-muted);
  word-break: break-all;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.media-caption-text {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  padding: 0.35rem 0.5rem;
  border-top: 1px solid var(--color-border);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

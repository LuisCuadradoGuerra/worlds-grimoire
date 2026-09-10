<script setup lang="ts">
import { ref, computed } from 'vue';
import type { CardBlock } from '../../../stores/worldStore';

const props = defineProps<{
  block: CardBlock;
  cardId: string;
}>();

const emit = defineEmits<{
  (e: 'update', data: any, title?: string): void;
  (e: 'delete'): void;
  (e: 'navigate', cardTitle: string): void;
}>();

const isEditingTitle = ref(false);
const titleInput = ref(props.block.title);
const contentInput = ref(props.block.data?.content || '');
const isPreviewMode = ref(false);

const saveTitle = () => {
  isEditingTitle.value = false;
  if (titleInput.value.trim() !== props.block.title) {
    emit('update', props.block.data, titleInput.value.trim());
  }
};

const handleContentChange = () => {
  emit('update', { ...props.block.data, content: contentInput.value });
};

// Convierte [[Nombre]] en links clickables para la vista previa
const parsedHtml = computed(() => {
  if (!contentInput.value) return '';
  const escaped = contentInput.value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  return escaped.replace(/\[\[(.*?)\]\]/g, (_match: string, title: string) => {
    return `<span class="wikilink-chip" data-title="${title}">📖 ${title}</span>`;
  }).replace(/\n/g, '<br>');
});

const handlePreviewClick = (e: MouseEvent) => {
  const target = (e.target as HTMLElement).closest('.wikilink-chip') as HTMLElement | null;
  if (target && target.dataset.title) {
    emit('navigate', target.dataset.title);
  }
};
</script>

<template>
  <div class="card-modular-block text-block">
    <div class="block-header">
      <div class="block-header-left">
        <span class="block-type-icon">📝</span>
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
          {{ block.title || 'Texto sin título' }}
          <span class="edit-hint-icon">✏️</span>
        </h4>
      </div>

      <div class="block-header-actions">
        <button 
          type="button" 
          class="block-action-btn" 
          :class="{ active: isPreviewMode }"
          @click="isPreviewMode = !isPreviewMode"
          :title="isPreviewMode ? 'Modo edición' : 'Vista previa de enlaces'"
        >
          {{ isPreviewMode ? '✏️ Editar' : '👁️ Vista' }}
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

    <div class="block-body">
      <div 
        v-if="isPreviewMode" 
        class="text-preview-area"
        @click="handlePreviewClick"
        v-html="parsedHtml"
      ></div>
      <textarea
        v-else
        v-model="contentInput"
        class="text-editor-area"
        placeholder="Escribe aquí el contenido... Usa [[Nombre de Carta]] para conectar automáticamente con otros elementos."
        rows="4"
        @input="handleContentChange"
      ></textarea>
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
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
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

.block-action-btn.active {
  background: var(--color-primary-transparent);
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.block-action-btn.delete-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
}

.block-body {
  padding: 0.75rem;
}

.text-editor-area {
  width: 100%;
  box-sizing: border-box;
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-main);
  font-family: inherit;
  font-size: 0.88rem;
  line-height: 1.5;
  padding: 0.6rem;
  resize: vertical;
  min-height: 80px;
  outline: none;
  transition: border-color var(--transition-fast);
}

.text-editor-area:focus {
  border-color: var(--color-primary);
}

.text-preview-area {
  min-height: 80px;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--color-text-main);
  padding: 0.4rem;
  word-break: break-word;
}

:deep(.wikilink-chip) {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.45rem;
  border-radius: var(--radius-sm);
  background: var(--color-tag-bg);
  border: 1px solid var(--color-tag-border);
  color: var(--color-tag-text);
  font-weight: 500;
  cursor: pointer;
  margin: 0 0.2rem;
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: all var(--transition-fast);
}

:deep(.wikilink-chip:hover) {
  background: var(--color-primary);
  color: #ffffff;
  border-color: var(--color-primary);
}
</style>

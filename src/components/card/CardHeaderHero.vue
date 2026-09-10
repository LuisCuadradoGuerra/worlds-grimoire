<script setup lang="ts">
import { ref } from 'vue';
import type { WorldCard, CardType } from '../../stores/worldStore';

const props = defineProps<{
  card: WorldCard;
}>();

const emit = defineEmits<{
  (e: 'update:title', val: string): void;
  (e: 'update:type', val: CardType): void;
  (e: 'update:image', val: string): void;
  (e: 'add-alias', val: string): void;
  (e: 'remove-alias', val: string): void;
}>();

const isEditingTitle = ref(false);
const titleVal = ref(props.card.title);
const isTypeMenuOpen = ref(false);
const isAddingAlias = ref(false);
const newAliasText = ref('');
const isEditingImage = ref(false);
const imageUrlInput = ref(props.card.image || '');

const cardTypesList: Array<{ type: CardType; icon: string }> = [
  { type: 'Personaje', icon: '🧙‍♂️' },
  { type: 'Objeto Mágico', icon: '⚔️' },
  { type: 'Ubicación', icon: '🏰' },
  { type: 'Facción', icon: '🛡️' },
  { type: 'Infraestructura', icon: '🏛️' },
  { type: 'Lore', icon: '📜' },
  { type: 'Tarea', icon: '📋' },
  { type: 'Evento', icon: '⚡' },
  { type: 'Ecología', icon: '🌿' }
];

const getTypeIcon = (type: CardType): string => {
  const found = cardTypesList.find(t => t.type === type);
  return found ? found.icon : '📄';
};

const saveTitle = () => {
  isEditingTitle.value = false;
  if (titleVal.value.trim() && titleVal.value.trim() !== props.card.title) {
    emit('update:title', titleVal.value.trim());
  }
};

const selectType = (t: CardType) => {
  emit('update:type', t);
  isTypeMenuOpen.value = false;
};

const submitNewAlias = () => {
  if (newAliasText.value.trim()) {
    emit('add-alias', newAliasText.value.trim());
    newAliasText.value = '';
  }
  isAddingAlias.value = false;
};

const saveImage = () => {
  isEditingImage.value = false;
  emit('update:image', imageUrlInput.value.trim());
};
</script>

<template>
  <div class="card-header-hero">
    <div class="hero-main-content">
      <!-- Fila superior: Tipo dropdown + Ojo de vista previa -->
      <div class="hero-type-bar">
        <div class="type-dropdown-wrapper">
          <button 
            type="button" 
            class="type-badge-btn" 
            @click="isTypeMenuOpen = !isTypeMenuOpen"
            title="Cambiar tipo de elemento"
          >
            <span class="type-icon">{{ getTypeIcon(card.type) }}</span>
            <span class="type-text">{{ card.type }}</span>
            <span class="type-arrow">▾</span>
          </button>

          <!-- Menú desplegable flotante de tipo -->
          <div v-if="isTypeMenuOpen" class="type-dropdown-menu">
            <div 
              v-for="item in cardTypesList" 
              :key="item.type"
              class="type-dropdown-item"
              :class="{ selected: item.type === card.type }"
              @click="selectType(item.type)"
            >
              <span class="dropdown-icon">{{ item.icon }}</span>
              <span class="dropdown-label">{{ item.type }}</span>
            </div>
          </div>
        </div>

        <button type="button" class="preview-eye-btn" title="Previsualizar elemento">
          👁️
        </button>
      </div>

      <!-- Título de la carta (Editable al clic) -->
      <div class="hero-title-container">
        <input 
          v-if="isEditingTitle"
          v-model="titleVal"
          type="text"
          class="hero-title-input"
          @blur="saveTitle"
          @keyup.enter="saveTitle"
          autofocus
        />
        <h2 
          v-else 
          class="hero-title" 
          @click="isEditingTitle = true"
          title="Clic para editar nombre"
        >
          {{ card.title }}
          <span class="title-edit-icon">✏️</span>
        </h2>
      </div>

      <!-- Fila de Alias con botón inline + Añadir -->
      <div class="hero-aliases-row">
        <span class="alias-header-label">Alias:</span>
        <div class="alias-chips-container">
          <span 
            v-for="alias in card.aliases || []" 
            :key="alias" 
            class="alias-chip"
          >
            {{ alias }}
            <button 
              type="button" 
              class="alias-remove-btn" 
              @click="emit('remove-alias', alias)"
              title="Eliminar alias"
            >
              ×
            </button>
          </span>

          <!-- Añadir alias inline -->
          <div v-if="isAddingAlias" class="alias-inline-add">
            <input 
              v-model="newAliasText"
              type="text"
              class="alias-input-inline"
              placeholder="Nuevo alias..."
              @keyup.enter="submitNewAlias"
              @blur="submitNewAlias"
              autofocus
            />
          </div>
          <button 
            v-else 
            type="button" 
            class="alias-add-btn" 
            @click="isAddingAlias = true"
          >
            + Añadir
          </button>
        </div>
      </div>
    </div>

    <!-- Retrato de la carta a la derecha -->
    <div class="hero-portrait-section">
      <div 
        class="portrait-box" 
        @click="isEditingImage = !isEditingImage"
        title="Clic para cambiar imagen de retrato"
      >
        <img 
          v-if="card.image" 
          :src="card.image" 
          :alt="card.title" 
          class="portrait-img" 
        />
        <div v-else class="portrait-placeholder">
          <span class="placeholder-icon">{{ getTypeIcon(card.type) }}</span>
          <span class="placeholder-text">+ Foto</span>
        </div>
        <div class="portrait-overlay">
          <span>📷</span>
        </div>
      </div>

      <!-- Popover para ingresar URL de imagen -->
      <div v-if="isEditingImage" class="portrait-edit-popover">
        <input 
          v-model="imageUrlInput" 
          type="text" 
          class="portrait-url-input" 
          placeholder="URL de la imagen (/portraits/pirric.jpg)..."
          @keyup.enter="saveImage"
        />
        <div class="popover-btns">
          <button type="button" class="btn-pop-cancel" @click="isEditingImage = false">Cancelar</button>
          <button type="button" class="btn-pop-save" @click="saveImage">Guardar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-header-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1rem 1rem 1rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  position: relative;
}

.hero-main-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.hero-type-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.type-dropdown-wrapper {
  position: relative;
}

.type-badge-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--color-surface-hover);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.type-badge-btn:hover {
  background: var(--color-border);
  border-color: var(--color-primary);
}

.type-icon {
  font-size: 0.95rem;
}

.type-arrow {
  font-size: 0.75rem;
  opacity: 0.6;
}

.type-dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  background: var(--color-popover-bg);
  border: 1px solid var(--color-popover-border);
  border-radius: var(--radius-md);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
  min-width: 170px;
  z-index: 100;
  padding: 0.35rem 0;
  overflow: hidden;
}

.type-dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.75rem;
  font-size: 0.82rem;
  color: var(--color-text-main);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.type-dropdown-item:hover {
  background: var(--color-surface-hover);
  color: var(--color-primary);
}

.type-dropdown-item.selected {
  background: var(--color-primary-transparent);
  color: var(--color-primary);
  font-weight: 600;
}

.preview-eye-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.preview-eye-btn:hover {
  background: var(--color-surface-hover);
  color: var(--color-text-main);
  border-color: var(--color-text-muted);
}

.hero-title-container {
  display: flex;
  align-items: center;
}

.hero-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--color-text-main);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  line-height: 1.25;
}

.title-edit-icon {
  font-size: 0.85rem;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.hero-title:hover .title-edit-icon {
  opacity: 0.7;
}

.hero-title-input {
  background: var(--color-input-bg);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  color: var(--color-text-main);
  font-size: 1.35rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  width: 100%;
  outline: none;
  font-family: inherit;
}

/* Fila de Alias */
.hero-aliases-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  font-size: 0.78rem;
  margin-top: 0.2rem;
}

.alias-header-label {
  color: var(--color-text-muted);
  font-weight: 600;
}

.alias-chips-container {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.alias-chip {
  background: var(--color-tag-bg);
  border: 1px solid var(--color-tag-border);
  color: var(--color-tag-text);
  font-size: 0.74rem;
  padding: 0.12rem 0.45rem;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.alias-remove-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 0;
  font-size: 0.85rem;
  line-height: 1;
}

.alias-remove-btn:hover {
  color: #ef4444;
}

.alias-add-btn {
  background: transparent;
  border: 1px dashed var(--color-border);
  color: var(--color-text-muted);
  padding: 0.12rem 0.45rem;
  border-radius: var(--radius-sm);
  font-size: 0.74rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.alias-add-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.alias-input-inline {
  background: var(--color-input-bg);
  border: 1px solid var(--color-primary);
  color: var(--color-text-main);
  font-size: 0.74rem;
  padding: 0.1rem 0.4rem;
  border-radius: var(--radius-sm);
  outline: none;
  font-family: inherit;
}

/* Retrato */
.hero-portrait-section {
  position: relative;
  flex-shrink: 0;
}

.portrait-box {
  width: 78px;
  height: 78px;
  border-radius: var(--radius-md);
  border: 2px solid var(--color-border);
  background: var(--color-bg-alt);
  overflow: hidden;
  cursor: pointer;
  position: relative;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  transition: transform var(--transition-fast), border-color var(--transition-fast);
}

.portrait-box:hover {
  border-color: var(--color-primary);
  transform: scale(1.03);
}

.portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.portrait-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  color: var(--color-text-muted);
}

.placeholder-icon {
  font-size: 1.4rem;
}

.placeholder-text {
  font-size: 0.65rem;
  font-weight: 600;
}

.portrait-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--transition-fast);
  color: #ffffff;
  font-size: 1.2rem;
}

.portrait-box:hover .portrait-overlay {
  opacity: 1;
}

.portrait-edit-popover {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 230px;
  background: var(--color-popover-bg);
  border: 1px solid var(--color-popover-border);
  border-radius: var(--radius-md);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  padding: 0.6rem;
  z-index: 110;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.portrait-url-input {
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 0.3rem 0.5rem;
  font-size: 0.78rem;
  border-radius: var(--radius-sm);
  outline: none;
}

.popover-btns {
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
}

.btn-pop-cancel, .btn-pop-save {
  font-size: 0.75rem;
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.btn-pop-cancel {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
}

.btn-pop-save {
  background: var(--color-primary);
  border: 1px solid var(--color-primary);
  color: #ffffff;
}
</style>

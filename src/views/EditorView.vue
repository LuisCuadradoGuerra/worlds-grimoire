<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useWorldStore } from '../stores/worldStore';
import GlobalHeader from '../components/GlobalHeader.vue';
import CardHeaderHero from '../components/card/CardHeaderHero.vue';
import CardPropertiesSection from '../components/card/CardPropertiesSection.vue';
import CardBlocksSection from '../components/card/CardBlocksSection.vue';
import { 
  Search, User, MapPin, Shield, Plus, 
  Trash2, BookOpen, Star, Flag, GripHorizontal,
  LayoutGrid, Columns, Rows, ArrowLeftRight, X
} from 'lucide-vue-next';

const store = useWorldStore();
const searchQuery = ref('');

// Navega a una tarjeta o la abre en el editor al pulsar sobre un wikilink
const navigateToCardByTitle = (title: string) => {
  const targetCard = store.cards.find(c => 
    c.title.toLowerCase() === title.toLowerCase() ||
    (c.aliases && c.aliases.some(a => a.toLowerCase() === title.toLowerCase()))
  );
  if (targetCard) {
    store.openCardInEditor(targetCard.id);
  }
};

const getIconForType = (type: string) => {
  switch (type) {
    case 'Personaje': return User;
    case 'Ubicación': return MapPin;
    case 'Infraestructura': return Shield;
    case 'Objeto Mágico': return Star;
    case 'Facción': return Flag;
    default: return BookOpen;
  }
};

const filteredDocuments = computed(() => {
  if (!searchQuery.value) return store.cards;
  return store.cards.filter(c => 
    c.title.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
    c.type.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const handleCreateNew = () => {
  const newCard = store.createEmptyCard('Ubicación');
  store.addCard(newCard);
  store.openCardInEditor(newCard.id);
};

// Alterna la apertura y cierre de cartas desde el panel lateral
const toggleCardOpen = (id: string) => {
  if (store.activeCardsIds.includes(id)) {
    store.closeCardInEditor(id);
  } else {
    store.openCardInEditor(id);
  }
};

const handleDelete = (id: string) => {
  if (confirm('¿Estás seguro de que quieres eliminar esta carta? Se eliminará de todas partes.')) {
    store.deleteCard(id);
  }
};

// --- ESTADO Y FUNCIONES DE DRAG & DROP Y DISTRIBUCIÓN ---
const draggedCardId = ref<string | null>(null);
const activeDropTarget = ref<{ cardId: string; position: 'top' | 'bottom' | 'left' | 'right' | 'swap' | 'new-column' } | null>(null);

const startDrag = (e: DragEvent, id: string) => {
  // Evitar iniciar arrastre si se hace clic sobre controles interactivos del formulario
  const target = e.target as HTMLElement;
  if (target && (target.closest('input') || target.closest('select') || target.closest('button') || target.closest('textarea') || target.closest('a'))) {
    e.preventDefault();
    return;
  }
  
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move';
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.setData('cardId', id);
  }
  
  // Usamos setTimeout para permitir que Chromium inicialice la sesión de arrastre nativa antes de activar el estado reactivo
  setTimeout(() => {
    draggedCardId.value = id;
  }, 0);
};

const endDrag = () => {
  draggedCardId.value = null;
  activeDropTarget.value = null;
};

const onDragEnter = (cardId: string, position: 'top' | 'bottom' | 'left' | 'right' | 'swap' | 'new-column') => {
  if (!draggedCardId.value || (position !== 'new-column' && draggedCardId.value === cardId)) return;
  activeDropTarget.value = { cardId, position };
};

const onDragOver = (e: DragEvent, cardId: string, position: 'top' | 'bottom' | 'left' | 'right' | 'swap' | 'new-column') => {
  if (!draggedCardId.value || (position !== 'new-column' && draggedCardId.value === cardId)) return;
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move';
  }
  if (activeDropTarget.value?.cardId !== cardId || activeDropTarget.value?.position !== position) {
    activeDropTarget.value = { cardId, position };
  }
};

const onDragLeave = (e: DragEvent, cardId: string, position: 'top' | 'bottom' | 'left' | 'right' | 'swap' | 'new-column') => {
  const currentTarget = e.currentTarget as HTMLElement;
  const relatedTarget = e.relatedTarget as HTMLElement;
  if (currentTarget && relatedTarget && currentTarget.contains(relatedTarget)) {
    return;
  }
  if (activeDropTarget.value?.cardId === cardId && activeDropTarget.value?.position === position) {
    activeDropTarget.value = null;
  }
};

const onDrop = (e: DragEvent, targetId: string, position: 'top' | 'bottom' | 'left' | 'right' | 'swap') => {
  e.preventDefault();
  e.stopPropagation();
  const sourceId = draggedCardId.value || e.dataTransfer?.getData('cardId') || e.dataTransfer?.getData('text/plain');
  if (sourceId && sourceId !== targetId) {
    store.moveCard(sourceId, targetId, position);
  }
  endDrag();
};

const onDropNewColumn = (e: DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  const sourceId = draggedCardId.value || e.dataTransfer?.getData('cardId') || e.dataTransfer?.getData('text/plain');
  if (sourceId) {
    store.moveCardToNewColumn(sourceId);
  }
  endDrag();
};

onMounted(() => {
  window.addEventListener('dragend', endDrag);
});

onUnmounted(() => {
  window.removeEventListener('dragend', endDrag);
});
</script>

<template>
  <div class="editor-layout">
    <GlobalHeader />

    <div class="workspace">
      <!-- SIDEBAR IZQUIERDO -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="search-box">
            <Search :size="16" class="icon" />
            <input type="text" v-model="searchQuery" placeholder="Buscar documentos..." />
          </div>
        </div>

        <div class="document-list">
          <div 
            v-for="doc in filteredDocuments" 
            :key="doc.id" 
            class="document-item"
            :class="{ active: store.activeCardsIds.includes(doc.id) }"
            @click="toggleCardOpen(doc.id)"
            :title="store.activeCardsIds.includes(doc.id) ? 'Clic para cerrar documento' : 'Clic para abrir documento'"
          >
            <component :is="getIconForType(doc.type)" :size="16" class="doc-icon" />
            <span class="doc-title">{{ doc.title }}</span>
            <button 
              v-if="store.activeCardsIds.includes(doc.id)" 
              class="doc-close-btn"
              @click.stop="store.closeCardInEditor(doc.id)"
              title="Cerrar documento"
            >
              <X :size="14" />
            </button>
          </div>
          
          <div v-if="filteredDocuments.length === 0" class="no-results">
            No se encontraron cartas.
          </div>
        </div>

        <button class="new-doc-btn" @click="handleCreateNew">
          <Plus :size="16" />
          <span>Nuevo documento</span>
        </button>
      </aside>

      <!-- ÁREA PRINCIPAL (TARJETAS) -->
      <main class="cards-workspace" :class="{ 'is-dragging-active': draggedCardId !== null }">
        <!-- BARRA DE CONTROL DE DISTRIBUCIÓN -->
        <div v-if="store.activeCardsIds.length > 0" class="editor-toolbar">
          <div class="toolbar-info">
            <span class="active-count">{{ store.activeCardsIds.length }} / 4 documentos</span>
          </div>
          <div class="toolbar-actions">
            <button 
              class="layout-btn" 
              @click="store.arrangeLayout('grid')" 
              title="Organizar en cuadrícula 2x2"
            >
              <LayoutGrid :size="15" />
              <span>Cuadrícula</span>
            </button>
            <button 
              class="layout-btn" 
              @click="store.arrangeLayout('columns')" 
              title="Organizar en columnas independientes"
            >
              <Columns :size="15" />
              <span>Columnas</span>
            </button>
            <button 
              class="layout-btn" 
              @click="store.arrangeLayout('rows')" 
              title="Organizar en una única columna"
            >
              <Rows :size="15" />
              <span>Filas</span>
            </button>
          </div>
        </div>

        <div class="cards-area">
          <div v-if="store.activeCardsIds.length === 0" class="empty-state">
            <h2>No hay documentos abiertos</h2>
            <p>Selecciona uno en el menú lateral o crea uno nuevo.</p>
          </div>

          <div 
            v-for="(col, colIndex) in store.editorLayout" 
            :key="`col-${colIndex}`" 
            class="editor-column"
          >
            <template v-for="cardId in col" :key="cardId">
              <div 
                v-if="store.getCardById(cardId)" 
                class="editor-card-container"
                :class="{ 'is-dragging': draggedCardId === cardId, 'is-drag-source': draggedCardId === cardId }"
              >
                <div class="editor-card">
                  
                  <!-- ZONAS DE SOLTADO: SIEMPRE EN EL DOM (SIN V-IF), CONTROLADAS POR CSS -->
                  <div class="card-dropzones-overlay">
                    <div 
                      class="dropzone drop-top" 
                      :class="{ active: activeDropTarget?.cardId === cardId && activeDropTarget?.position === 'top' }"
                      @dragenter.prevent="onDragEnter(cardId, 'top')"
                      @dragover.prevent="onDragOver($event, cardId, 'top')"
                      @dragleave="onDragLeave($event, cardId, 'top')"
                      @drop.prevent="onDrop($event, cardId, 'top')"
                    >
                      <div class="dropzone-indicator">Insertar arriba</div>
                    </div>
                    <div 
                      class="dropzone drop-bottom" 
                      :class="{ active: activeDropTarget?.cardId === cardId && activeDropTarget?.position === 'bottom' }"
                      @dragenter.prevent="onDragEnter(cardId, 'bottom')"
                      @dragover.prevent="onDragOver($event, cardId, 'bottom')"
                      @dragleave="onDragLeave($event, cardId, 'bottom')"
                      @drop.prevent="onDrop($event, cardId, 'bottom')"
                    >
                      <div class="dropzone-indicator">Insertar abajo</div>
                    </div>
                    <div 
                      class="dropzone drop-left" 
                      :class="{ active: activeDropTarget?.cardId === cardId && activeDropTarget?.position === 'left' }"
                      @dragenter.prevent="onDragEnter(cardId, 'left')"
                      @dragover.prevent="onDragOver($event, cardId, 'left')"
                      @dragleave="onDragLeave($event, cardId, 'left')"
                      @drop.prevent="onDrop($event, cardId, 'left')"
                    >
                      <div class="dropzone-indicator">Columna izquierda</div>
                    </div>
                    <div 
                      class="dropzone drop-right" 
                      :class="{ active: activeDropTarget?.cardId === cardId && activeDropTarget?.position === 'right' }"
                      @dragenter.prevent="onDragEnter(cardId, 'right')"
                      @dragover.prevent="onDragOver($event, cardId, 'right')"
                      @dragleave="onDragLeave($event, cardId, 'right')"
                      @drop.prevent="onDrop($event, cardId, 'right')"
                    >
                      <div class="dropzone-indicator">Columna derecha</div>
                    </div>
                    <div 
                      class="dropzone drop-center" 
                      :class="{ active: activeDropTarget?.cardId === cardId && activeDropTarget?.position === 'swap' }"
                      @dragenter.prevent="onDragEnter(cardId, 'swap')"
                      @dragover.prevent="onDragOver($event, cardId, 'swap')"
                      @dragleave="onDragLeave($event, cardId, 'swap')"
                      @drop.prevent="onDrop($event, cardId, 'swap')"
                    >
                      <div class="dropzone-indicator swap-indicator">
                        <ArrowLeftRight :size="16" />
                        <span>Intercambiar</span>
                      </div>
                    </div>
                  </div>

                  <!-- CABECERA SUPERIOR DE LA TARJETA (Drag Handle y Controles de Ventana) -->
                  <header 
                    class="card-header" 
                    draggable="true" 
                    @dragstart="startDrag($event, cardId)"
                    @dragend="endDrag"
                  >
                    <div 
                      class="drag-handle" 
                      title="Arrastrar para mover o intercambiar posición"
                    >
                      <GripHorizontal :size="16" />
                      <span class="card-bar-title">{{ store.getCardById(cardId)!.title }}</span>
                    </div>
                    
                    <div class="card-actions">
                      <button class="action-btn" @click="handleDelete(cardId)" title="Borrar elemento">
                        <Trash2 :size="16" class="text-danger" />
                      </button>
                      <button class="close-btn" @click="store.closeCardInEditor(cardId)" title="Cerrar pestaña">×</button>
                    </div>
                  </header>

                  <!-- CUERPO MODULAR DE LA CARTA (HERO + PROPIEDADES + BLOQUES) -->
                  <div class="card-body modular-card-body">
                    <!-- 1. SECCIÓN SUPERIOR HERO -->
                    <CardHeaderHero
                      :card="store.getCardById(cardId)!"
                      @update:title="val => store.updateCard(cardId, { title: val })"
                      @update:type="val => store.updateCard(cardId, { type: val })"
                      @update:image="val => store.updateCard(cardId, { image: val })"
                      @add-alias="val => store.addAlias(cardId, val)"
                      @remove-alias="val => store.removeAlias(cardId, val)"
                    />

                    <!-- 2. SECCIÓN DE PROPIEDADES -->
                    <CardPropertiesSection
                      :card="store.getCardById(cardId)!"
                      @add-property="prop => store.addProperty(cardId, prop)"
                      @update-property="(propId, updated) => store.updateProperty(cardId, propId, updated)"
                      @delete-property="propId => store.deleteProperty(cardId, propId)"
                      @navigate-to-card="targetId => store.openCardInEditor(targetId)"
                    />

                    <!-- 3. SECCIÓN DE ELEMENTOS Y BLOQUES MODULARES -->
                    <CardBlocksSection
                      :card="store.getCardById(cardId)!"
                      @add-block="blk => store.addBlock(cardId, blk)"
                      @update-block="(blkId, data, title) => store.updateBlock(cardId, blkId, data, title)"
                      @delete-block="blkId => store.deleteBlock(cardId, blkId)"
                      @navigate-by-title="title => navigateToCardByTitle(title)"
                    />
                  </div>
              </div>
            </div>
          </template>
          </div>

          <!-- ZONA PARA NUEVA COLUMNA AL ARRASTRAR (CONTROLADA POR CSS) -->
          <div 
            class="new-column-dropzone"
            :class="{ active: activeDropTarget?.position === 'new-column' }"
            @dragenter.prevent="onDragEnter('', 'new-column')"
            @dragover.prevent="onDragOver($event, '', 'new-column')"
            @dragleave="onDragLeave($event, '', 'new-column')"
            @drop.prevent="onDropNewColumn($event)"
          >
            <div class="new-column-content">
              <Plus :size="24" />
              <span>Nueva columna</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.editor-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--color-bg-base);
  color: var(--color-text-main);
  overflow: hidden;
}

.workspace {
  display: flex;
  flex-grow: 1;
  height: calc(100vh - 60px);
  overflow: hidden;
}

/* SIDEBAR */
.sidebar {
  width: 280px;
  min-width: 280px;
  background-color: rgba(24, 26, 32, 0.8);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  padding: var(--spacing-sm) 0;
  z-index: 10;
}

.sidebar-header {
  padding: 0 var(--spacing-md) var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.search-box {
  display: flex;
  align-items: center;
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-sm);
  padding: 6px 10px;
  gap: var(--spacing-sm);
}

.search-box input {
  background: transparent;
  border: none;
  color: var(--color-text-main);
  outline: none;
  width: 100%;
  font-size: var(--font-size-sm);
}

.search-box .icon {
  color: var(--color-text-muted);
}

.document-list {
  flex-grow: 1;
  overflow-y: auto;
  padding: var(--spacing-sm) 0;
}

.document-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: 8px var(--spacing-md);
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  transition: all var(--transition-fast);
  position: relative;
}

.document-item:hover {
  background-color: var(--color-bg-surface-hover);
  color: var(--color-text-main);
}

.document-item.active {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--color-text-main);
  border-left: 3px solid var(--color-primary);
}

.doc-title {
  flex-grow: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  padding: 2px 4px;
  border-radius: var(--border-radius-sm);
  transition: all var(--transition-fast);
  opacity: 0.6;
}

.doc-close-btn:hover {
  color: var(--color-danger);
  background-color: var(--color-bg-base);
  opacity: 1;
}

.document-item:hover .doc-close-btn {
  opacity: 1;
}

.doc-icon {
  color: var(--color-primary);
}

.no-results {
  padding: var(--spacing-md);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: center;
}

.new-doc-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  border-top: 1px solid var(--color-border);
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.new-doc-btn:hover {
  color: var(--color-text-main);
  background-color: var(--color-bg-surface-hover);
}

/* WORKSPACE Y BARRA DE HERRAMIENTAS */
.cards-workspace {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-xs) var(--spacing-md);
  background-color: var(--color-bg-surface);
  border-bottom: 1px solid var(--color-border);
}

.toolbar-info {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  font-weight: 500;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.layout-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--border-radius-sm);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg-base);
  transition: all var(--transition-fast);
}

.layout-btn:hover {
  color: var(--color-text-main);
  background-color: var(--color-bg-surface-hover);
  border-color: var(--color-primary);
}

/* CARDS AREA */
.cards-area {
  flex-grow: 1;
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  overflow: hidden;
  background-color: var(--color-bg-base);
}

.editor-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  min-width: 0;
  height: 100%;
}

.editor-card-container {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  transition: opacity var(--transition-fast);
}

.editor-card-container.is-dragging {
  opacity: 0.45;
}

/* ZONAS DE SOLTADO (DROPZONES) ACTIVAS SOLO DURANTE EL ARRASTRE */
.card-dropzones-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  pointer-events: none;
  visibility: hidden;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

/* Solo cuando hay un arrastre activo en el workspace y en cartas distintas a la arrastrada */
.is-dragging-active .editor-card-container:not(.is-drag-source) .card-dropzones-overlay {
  visibility: visible;
  opacity: 1;
}

.dropzone {
  position: absolute;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  opacity: 0;
}

/* Solo las cartas destino permiten soltado durante el arrastre */
.is-dragging-active .editor-card-container:not(.is-drag-source) .dropzone {
  pointer-events: auto;
}

.drop-top { top: 0; left: 20%; right: 20%; height: 25%; }
.drop-bottom { bottom: 0; left: 20%; right: 20%; height: 25%; }
.drop-left { top: 0; bottom: 0; left: 0; width: 20%; }
.drop-right { top: 0; bottom: 0; right: 0; width: 20%; }
.drop-center { top: 25%; bottom: 25%; left: 20%; right: 20%; }

.dropzone.active {
  opacity: 1;
  background-color: var(--color-dropzone-bg);
  border: 2px dashed var(--color-dropzone-border);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-glow);
}

.dropzone-indicator {
  background-color: var(--color-bg-surface);
  color: var(--color-text-main);
  border: 1px solid var(--color-dropzone-border);
  padding: 4px 10px;
  border-radius: var(--border-radius-pill);
  font-size: var(--font-size-sm);
  font-weight: 500;
  box-shadow: var(--shadow-md);
  pointer-events: none;
  display: flex;
  align-items: center;
  gap: 6px;
}

.swap-indicator {
  background-color: var(--color-primary);
  color: var(--color-text-main);
  border-color: var(--color-primary-hover);
  padding: 6px 14px;
}

.new-column-dropzone {
  width: 220px;
  min-width: 220px;
  border: 2px dashed var(--color-border);
  border-radius: var(--border-radius-lg);
  display: none;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  background-color: var(--color-bg-surface);
}

.is-dragging-active .new-column-dropzone {
  display: flex;
}

.new-column-dropzone.active {
  border-color: var(--color-dropzone-border);
  background-color: var(--color-dropzone-bg);
  box-shadow: var(--shadow-glow);
}

.new-column-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-align: center;
  padding: var(--spacing-md);
  pointer-events: none;
}

.new-column-dropzone.active .new-column-content {
  color: var(--color-primary-hover);
}

.empty-state {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
}

.editor-card {
  flex: 1;
  min-width: 300px;
  background-color: var(--color-bg-surface);
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  z-index: 10;
}

.card-header {
  padding: 0.35rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-surface-hover);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: grab;
  user-select: none;
  min-height: 34px;
}

.card-header:active {
  cursor: grabbing;
}

.drag-handle {
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 2px 6px;
  border-radius: var(--border-radius-sm);
  cursor: grab;
  transition: all var(--transition-fast);
}

.drag-handle:hover {
  background-color: var(--color-bg-base);
  color: var(--color-text-main);
}

.drag-handle svg {
  pointer-events: none;
}

.card-bar-title {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-muted);
  letter-spacing: 0.2px;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.action-btn {
  color: var(--color-text-muted);
  padding: 4px;
  border-radius: var(--border-radius-sm);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background-color: var(--color-bg-base);
  color: var(--color-text-main);
}

.text-success { color: var(--color-success); }
.text-danger { color: var(--color-danger); }

.close-btn {
  color: var(--color-text-muted);
  font-size: 20px;
  line-height: 1;
  padding: 0 4px;
  cursor: pointer;
}

.close-btn:hover {
  color: var(--color-text-main);
}

/* CARD BODY MODULAR */
.card-body.modular-card-body {
  padding: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  flex: 1;
  background-color: var(--color-surface);
}

.section-title {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 4px;
}

.hint {
  font-size: 0.85em;
  color: var(--color-primary);
  margin-bottom: var(--spacing-sm);
  background: rgba(var(--color-primary-rgb), 0.1);
  padding: 4px 8px;
  border-radius: 4px;
}

.content-textarea {
  width: 100%;
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
  font-family: inherit;
  font-size: var(--font-size-base);
  resize: vertical;
}

.content-textarea:focus {
  outline: none;
  border-color: var(--color-primary);
}

.edit-content {
  position: relative;
}

.suggestions-dropdown {
  position: absolute;
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 50;
  min-width: 200px;
  max-width: 300px;
  overflow: hidden;
  animation: slideDown 0.2s ease;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.suggestion-item:hover {
  background-color: var(--color-bg-surface-hover);
}

.sugg-icon {
  color: var(--color-primary);
}

.sugg-title {
  font-size: 0.9rem;
  color: var(--color-text-main);
  font-weight: 500;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.view-content {
  padding: var(--spacing-sm) 0;
}

/* CUSTOM FIELDS FORMS */
.edit-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.edit-form-stack {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-group label {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.form-group input, .form-group textarea {
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 8px;
  border-radius: var(--border-radius-sm);
  font-family: inherit;
}

.form-group input:focus, .form-group textarea:focus {
  outline: none;
  border-color: var(--color-primary);
}

/* CHARACTER SHEET VIEW */
.sheet-card {
  background-color: #fcf1e3;
  color: #5c1b1b;
  padding: var(--spacing-md);
  border-radius: var(--border-radius-md);
  border: 2px solid #d9c5a5;
  font-family: serif;
}

.sheet-stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  font-weight: bold;
  font-size: var(--font-size-sm);
  color: #a83232;
}

.sheet-stats.mt {
  margin-top: var(--spacing-sm);
}

.sheet-stats .val {
  color: #333;
  font-weight: normal;
}

/* TABLE VIEW (OBJECTS) */
.table-view table {
  width: 100%;
  border-collapse: collapse;
}

.table-view th, .table-view td {
  border: 1px solid var(--color-border);
  padding: 8px 12px;
  text-align: left;
}

.table-view th {
  background-color: var(--color-bg-base);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

/* FACTION VIEW */
.faction-view {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
.faction-row p {
  margin-top: 4px;
  color: var(--color-text-muted);
  background-color: var(--color-bg-base);
  padding: var(--spacing-sm);
  border-radius: var(--border-radius-sm);
}
</style>

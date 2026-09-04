<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useWorldStore, type CardType, type WorldCard } from '../stores/worldStore';
import GlobalHeader from '../components/GlobalHeader.vue';
import RichTextRenderer from '../components/RichTextRenderer.vue';
import { 
  Search, User, MapPin, Shield, Plus, 
  Trash2, Edit3, Check, BookOpen, Star, Flag, GripHorizontal
} from 'lucide-vue-next';

const store = useWorldStore();
const searchQuery = ref('');

// Para saber qué cartas están en modo edición
const editingCards = ref<Set<string>>(new Set());

// Añadir automáticamente las cartas al modo edición cuando se abren
watch(() => store.activeCardsIds, (newIds) => {
  newIds.forEach(id => editingCards.value.add(id));
}, { immediate: true });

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

const toggleEdit = (id: string) => {
  if (editingCards.value.has(id)) {
    editingCards.value.delete(id);
  } else {
    editingCards.value.add(id);
  }
};

const handleDelete = (id: string) => {
  if (confirm('¿Estás seguro de que quieres eliminar esta carta? Se eliminará de todas partes.')) {
    store.deleteCard(id);
    editingCards.value.delete(id);
  }
};

const changeCardType = (card: WorldCard, newType: CardType) => {
  // Cuando cambiamos el tipo, recreamos la carta manteniendo el título, ID y contenido básico
  const newCard = store.createEmptyCard(newType);
  newCard.id = card.id;
  newCard.title = card.title;
  newCard.content = card.content;
  newCard.position = card.position;
  store.updateCard(card.id, newCard);
};

// --- LÓGICA DE AUTOCOMPLETADO (SMART SUGGESTIONS) ---
const autocompleteState = ref({
  cardId: '',
  cursorPos: 0,
  top: 0,
  left: 0,
  suggestions: [] as Array<{ card: WorldCard, matchLength: number, matchText: string }>
});

const getCaretCoordinates = (element: HTMLTextAreaElement, position: number) => {
  const div = document.createElement('div');
  const style = div.style;
  const computed = window.getComputedStyle(element);

  style.whiteSpace = 'pre-wrap';
  style.wordWrap = 'break-word';
  style.position = 'absolute';
  style.visibility = 'hidden';
  
  const properties = [
    'direction', 'boxSizing', 'width', 'height', 'overflowX', 'overflowY',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
    'borderStyle', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
    'fontSizeAdjust', 'lineHeight', 'fontFamily', 'textAlign', 'textTransform',
    'textIndent', 'textDecoration', 'letterSpacing', 'wordSpacing', 'tabSize', 'MozTabSize'
  ];
  
  properties.forEach(prop => {
    (style as any)[prop] = (computed as any)[prop];
  });

  div.textContent = element.value.substring(0, position);
  
  const span = document.createElement('span');
  span.textContent = element.value.substring(position) || '.';
  div.appendChild(span);
  
  document.body.appendChild(div);
  
  const coordinates = {
    top: span.offsetTop + parseInt(computed.borderTopWidth || '0'),
    left: span.offsetLeft + parseInt(computed.borderLeftWidth || '0'),
    height: parseInt(computed.lineHeight || '20')
  };
  
  document.body.removeChild(div);
  return coordinates;
};

const handleInput = (card: WorldCard, e: Event) => {
  autocompleteState.value.suggestions = [];
  
  const textarea = e.target as HTMLTextAreaElement;
  const cursorPos = textarea.selectionStart;
  const textBefore = card.content.slice(0, cursorPos);
  const recentText = textBefore.toLowerCase();
  
  // 1. Check for exact full match to auto-replace (SIEMPRE ACTIVO)
  let exactMatch = null;
  for (const storeCard of store.cards) {
    if (storeCard.id === card.id) continue;
    
    const titleLower = storeCard.title.toLowerCase();
    if (recentText.endsWith(titleLower)) {
      const unclosedBrackets = recentText.lastIndexOf('[[');
      const closedBrackets = recentText.lastIndexOf(']]');
      if (unclosedBrackets > closedBrackets && unclosedBrackets >= recentText.length - titleLower.length - 2) {
        continue;
      }
      exactMatch = { card: storeCard, matchLength: titleLower.length };
      break;
    }
  }
  
  if (exactMatch) {
    const textAfter = card.content.slice(cursorPos);
    const matchLen = exactMatch.matchLength;
    const targetTitle = exactMatch.card.title;
    
    const newTextBefore = textBefore.slice(0, -matchLen) + `[[${targetTitle}]]`;
    card.content = newTextBefore + textAfter;
    
    setTimeout(() => {
      textarea.selectionStart = newTextBefore.length;
      textarea.selectionEnd = newTextBefore.length;
    }, 0);
    return;
  }
  
  // Si la opción está desactivada, salimos sin buscar sugerencias parciales
  if (!store.settings.autoSuggestLinks) return;
  
  // 2. Check for partial matches (dropdown suggestions)
  const suggestions: Array<{ card: WorldCard, matchLength: number, matchText: string }> = [];
  
  for (const storeCard of store.cards) {
    if (storeCard.id === card.id) continue;
    if (storeCard.title.length < 3) continue;
    
    const titleLower = storeCard.title.toLowerCase();
    
    for (let i = titleLower.length - 1; i >= 3; i--) {
      const prefix = titleLower.substring(0, i);
      if (recentText.endsWith(prefix)) {
        const unclosedBrackets = recentText.lastIndexOf('[[');
        const closedBrackets = recentText.lastIndexOf(']]');
        if (unclosedBrackets > closedBrackets && unclosedBrackets >= recentText.length - prefix.length - 2) {
          break; 
        }
        suggestions.push({
          card: storeCard,
          matchLength: i,
          matchText: recentText.slice(-i)
        });
        break; // max match length for this card
      }
    }
  }
  
  if (suggestions.length > 0) {
    suggestions.sort((a, b) => b.matchLength - a.matchLength);
    
    // Obtener las coordenadas del cursor relativas al textarea
    const coords = getCaretCoordinates(textarea, cursorPos);
    
    autocompleteState.value = {
      cardId: card.id,
      cursorPos,
      top: coords.top + coords.height - textarea.scrollTop + 4, // 4px de margen abajo del texto
      left: coords.left - textarea.scrollLeft,
      suggestions: suggestions.slice(0, 5) // max 5 suggestions
    };
  } else {
    autocompleteState.value.cardId = '';
  }
};

const acceptSuggestion = (suggestion: { card: WorldCard, matchLength: number }) => {
  const card = store.getCardById(autocompleteState.value.cardId);
  if (!card) return;
  
  const textBefore = card.content.slice(0, autocompleteState.value.cursorPos);
  const textAfter = card.content.slice(autocompleteState.value.cursorPos);
  
  const matchLen = suggestion.matchLength;
  const targetTitle = suggestion.card.title;
  
  const newTextBefore = textBefore.slice(0, -matchLen) + `[[${targetTitle}]]`;
  card.content = newTextBefore + textAfter;
  
  autocompleteState.value.suggestions = [];
  autocompleteState.value.cardId = '';
  
  const textarea = document.getElementById(`textarea-${card.id}`) as HTMLTextAreaElement;
  if (textarea) {
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = newTextBefore.length;
      textarea.selectionEnd = newTextBefore.length;
    }, 0);
  }
};

const handleKeyDown = (card: WorldCard, e: KeyboardEvent) => {
  if (e.key === 'Tab' && autocompleteState.value.cardId === card.id && autocompleteState.value.suggestions.length > 0) {
    e.preventDefault();
    acceptSuggestion(autocompleteState.value.suggestions[0]);
  } else if (e.key === 'Escape') {
    autocompleteState.value.suggestions = [];
    autocompleteState.value.cardId = '';
  }
};

// --- LÓGICA DE DRAG & DROP LAYOUT ---
const startDrag = (e: DragEvent, id: string) => {
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move';
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('cardId', id);
  }
};

const onDrop = (e: DragEvent, targetId: string, position: 'top' | 'bottom' | 'left' | 'right') => {
  const draggedId = e.dataTransfer?.getData('cardId');
  if (draggedId && draggedId !== targetId) {
    store.moveCard(draggedId, targetId, position);
  }
};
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
            @click="store.openCardInEditor(doc.id)"
          >
            <component :is="getIconForType(doc.type)" :size="16" class="doc-icon" />
            <span class="doc-title">{{ doc.title }}</span>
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
      <main class="cards-area">
        <div v-if="store.activeCardsIds.length === 0" class="empty-state">
          <h2>No hay documentos abiertos</h2>
          <p>Selecciona uno en el menú lateral o crea uno nuevo.</p>
        </div>

        <div v-for="(col, colIndex) in store.editorLayout" :key="`col-${colIndex}`" class="editor-column">
          <template v-for="cardId in col" :key="cardId">
            <div v-if="store.getCardById(cardId)" class="editor-card-container">
              <div class="editor-card">
                
                <!-- DROPZONES -->
                <div class="dropzone drop-top" @dragover.prevent @drop="onDrop($event, cardId, 'top')"></div>
                <div class="dropzone drop-bottom" @dragover.prevent @drop="onDrop($event, cardId, 'bottom')"></div>
                <div class="dropzone drop-left" @dragover.prevent @drop="onDrop($event, cardId, 'left')"></div>
                <div class="dropzone drop-right" @dragover.prevent @drop="onDrop($event, cardId, 'right')"></div>

                <!-- CABECERA DE LA CARTA (Drag Handle) -->
                <header class="card-header" draggable="true" @dragstart="startDrag($event, cardId)">
                  <div class="drag-handle"><GripHorizontal :size="16" /></div>
                  <div class="card-title-group">
                    <div v-if="editingCards.has(cardId)" class="edit-title">
                      <input v-model="store.getCardById(cardId)!.title" type="text" class="title-input" placeholder="Título de la carta" />
                      <select 
                        :value="store.getCardById(cardId)!.type" 
                        @change="(e) => changeCardType(store.getCardById(cardId)!, (e.target as HTMLSelectElement).value as CardType)" 
                        class="type-select"
                      >
                        <option value="Ubicación">Ubicación</option>
                        <option value="Personaje">Personaje</option>
                        <option value="Objeto Mágico">Objeto Mágico</option>
                        <option value="Facción">Facción</option>
                        <option value="Infraestructura">Infraestructura</option>
                        <option value="Lore">Lore</option>
                      </select>
                    </div>
                    <div v-else class="view-title">
                      <h2 class="card-title">{{ store.getCardById(cardId)!.title }}</h2>
                      <span class="card-type">
                        <component :is="getIconForType(store.getCardById(cardId)!.type)" :size="14" />
                        {{ store.getCardById(cardId)!.type }}
                      </span>
                    </div>
                    
                    <div class="card-actions">
                      <button class="action-btn" @click="toggleEdit(cardId)" :title="editingCards.has(cardId) ? 'Guardar' : 'Editar'">
                        <Check v-if="editingCards.has(cardId)" :size="18" class="text-success" />
                        <Edit3 v-else :size="18" />
                      </button>
                      <button class="action-btn" @click="handleDelete(cardId)" title="Borrar">
                        <Trash2 :size="18" class="text-danger" />
                      </button>
                      <button class="close-btn" @click="store.closeCardInEditor(cardId)">×</button>
                    </div>
                  </div>
                </header>

                <!-- CUERPO DE LA CARTA -->
                <div class="card-body">
                  
                  <!-- CONTENIDO PRINCIPAL Y ENLACES (VISTA VS EDICIÓN) -->
                  <div class="text-section">
                    <h3 class="section-title">Contenido</h3>
                    
                    <div v-if="editingCards.has(cardId)" class="edit-content">
                      <textarea 
                        :id="`textarea-${cardId}`"
                        v-model="store.getCardById(cardId)!.content" 
                        class="content-textarea" 
                        placeholder="Escribe la historia o descripción aquí..."
                        rows="8"
                        @input="handleInput(store.getCardById(cardId)!, $event)"
                        @keydown="handleKeyDown(store.getCardById(cardId)!, $event)"
                      ></textarea>
                      
                      <div 
                        v-if="autocompleteState.cardId === cardId && autocompleteState.suggestions.length > 0" 
                        class="suggestions-dropdown"
                        :style="{ top: autocompleteState.top + 'px', left: autocompleteState.left + 'px' }"
                      >
                        <div 
                          v-for="sugg in autocompleteState.suggestions" 
                          :key="sugg.card.id"
                          class="suggestion-item"
                          @click="acceptSuggestion(sugg)"
                        >
                          <component :is="getIconForType(sugg.card.type)" :size="14" class="sugg-icon" />
                          <span class="sugg-title">{{ sugg.card.title }}</span>
                        </div>
                      </div>
                    </div>
                    <div v-else class="view-content rich-text">
                      <RichTextRenderer v-if="store.getCardById(cardId)!.content" :content="store.getCardById(cardId)!.content" />
                      <span v-else class="text-muted">Sin contenido.</span>
                    </div>
                  </div>

                  <!-- DATOS ESPECÍFICOS POR TIPO -->
                  
                  <!-- 1. PERSONAJE -->
                  <div v-if="store.getCardById(cardId)!.type === 'Personaje'" class="specific-section">
                    <h3 class="section-title">Hoja de Personaje</h3>
                    
                    <div v-if="editingCards.has(cardId)" class="edit-grid">
                      <div class="form-group">
                        <label>Nivel</label>
                        <input type="number" v-model="(store.getCardById(cardId) as any).level" />
                      </div>
                      <div class="form-group">
                        <label>Edad</label>
                        <input type="number" v-model="(store.getCardById(cardId) as any).age" />
                      </div>
                      <div class="form-group">
                        <label>Raza</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).race" />
                      </div>
                      <div class="form-group">
                        <label>Clase</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).characterClass" />
                      </div>
                      <div class="form-group">
                        <label>Subclase</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).subclass" />
                      </div>
                      <div class="form-group">
                        <label>Alineamiento</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).alignment" />
                      </div>
                    </div>
                    
                    <div v-else class="sheet-card">
                      <div class="sheet-stats">
                        <span class="stat">Nivel: <span class="val">{{ (store.getCardById(cardId) as any).level || '?' }}</span></span>
                        <span class="stat">Edad: <span class="val">{{ (store.getCardById(cardId) as any).age || '?' }}</span></span>
                        <span class="stat">Raza: <span class="val">{{ (store.getCardById(cardId) as any).race || 'Desconocida' }}</span></span>
                        <span class="stat">Clase: <span class="val">{{ (store.getCardById(cardId) as any).characterClass || 'Ninguna' }}</span></span>
                        <span class="stat">Subclase: <span class="val">{{ (store.getCardById(cardId) as any).subclass || '-' }}</span></span>
                      </div>
                      <div class="sheet-stats mt">
                        <span class="stat">Alineamiento: <span class="val">{{ (store.getCardById(cardId) as any).alignment || 'Neutral' }}</span></span>
                      </div>
                    </div>
                  </div>

                  <!-- 2. OBJETO MÁGICO -->
                  <div v-if="store.getCardById(cardId)!.type === 'Objeto Mágico'" class="specific-section">
                    <h3 class="section-title">Propiedades Mágicas</h3>
                    
                    <div v-if="editingCards.has(cardId)" class="edit-grid">
                      <div class="form-group">
                        <label>Nivel del Objeto</label>
                        <input type="number" v-model="(store.getCardById(cardId) as any).itemLevel" />
                      </div>
                      <div class="form-group">
                        <label>Peso (kg)</label>
                        <input type="number" step="0.1" v-model="(store.getCardById(cardId) as any).weight" />
                      </div>
                      <div class="form-group">
                        <label>Valor (Oro)</label>
                        <input type="number" v-model="(store.getCardById(cardId) as any).goldValue" />
                      </div>
                    </div>

                    <div v-else class="table-view">
                      <table>
                        <thead>
                          <tr><th>Nivel</th><th>Peso</th><th>Valor en Oro</th></tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>{{ (store.getCardById(cardId) as any).itemLevel || 0 }}</td>
                            <td>{{ (store.getCardById(cardId) as any).weight || 0 }} kg</td>
                            <td>{{ (store.getCardById(cardId) as any).goldValue || 0 }} po</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <!-- 3. FACCIÓN -->
                  <div v-if="store.getCardById(cardId)!.type === 'Facción'" class="specific-section">
                    <h3 class="section-title">Detalles de Facción</h3>
                    
                    <div v-if="editingCards.has(cardId)" class="edit-form-stack">
                      <div class="form-group">
                        <label>Líder</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).leader" placeholder="¿Quién lidera la facción?" />
                      </div>
                      <div class="form-group">
                        <label>Seguidores</label>
                        <input type="text" v-model="(store.getCardById(cardId) as any).followers" placeholder="Ej: Ejército de no-muertos, pueblo llano..." />
                      </div>
                      <div class="form-group">
                        <label>Filosofía</label>
                        <textarea v-model="(store.getCardById(cardId) as any).philosophy" rows="3" placeholder="Dogmas, creencias..."></textarea>
                      </div>
                      <div class="form-group">
                        <label>Historia Reciente</label>
                        <textarea v-model="(store.getCardById(cardId) as any).history" rows="3"></textarea>
                      </div>
                    </div>

                    <div v-else class="faction-view">
                      <div class="faction-row"><strong>Líder:</strong> {{ (store.getCardById(cardId) as any).leader || 'Desconocido' }}</div>
                      <div class="faction-row"><strong>Seguidores:</strong> {{ (store.getCardById(cardId) as any).followers || 'Desconocidos' }}</div>
                      <div class="faction-row">
                        <strong>Filosofía:</strong>
                        <p>{{ (store.getCardById(cardId) as any).philosophy || 'Sin filosofía establecida.' }}</p>
                      </div>
                      <div class="faction-row">
                        <strong>Historia Reciente:</strong>
                        <p>{{ (store.getCardById(cardId) as any).history || 'Sin registros recientes.' }}</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </template>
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
  min-width: 0; /* Permite shrink */
  height: 100%;
}

.editor-card-container {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
}

.dropzone {
  position: absolute;
  z-index: 100;
  background-color: rgba(var(--color-primary-rgb), 0.2);
  opacity: 0;
  transition: opacity 0.2s;
}

.dropzone:hover, .dropzone.drag-over {
  opacity: 1;
  border: 2px dashed var(--color-primary);
}

.drop-top { top: 0; left: 0; right: 0; height: 30%; }
.drop-bottom { bottom: 0; left: 0; right: 0; height: 30%; }
.drop-left { top: 0; bottom: 0; left: 0; width: 30%; }
.drop-right { top: 0; bottom: 0; right: 0; width: 30%; }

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
  padding: var(--spacing-md) var(--spacing-xl);
  border-bottom: 1px solid var(--color-border);
  background-color: rgba(255, 255, 255, 0.02);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  cursor: grab;
}

.card-header:active {
  cursor: grabbing;
}

.drag-handle {
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-title-group {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.view-title {
  flex-grow: 1;
}

.card-title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  margin: 0 0 8px 0;
}

.card-type {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.edit-title {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.title-input {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  background: transparent;
  border: 1px dashed var(--color-border);
  color: var(--color-text-main);
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  width: 100%;
}

.title-input:focus {
  outline: none;
  border-color: var(--color-primary);
  background: var(--color-bg-base);
}

.type-select {
  background: var(--color-bg-base);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  width: fit-content;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.action-btn {
  color: var(--color-text-muted);
  padding: 6px;
  border-radius: var(--border-radius-sm);
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background-color: var(--color-bg-base);
  color: var(--color-text-main);
}

.text-success { color: #28a745; }
.text-danger { color: #dc3545; }

.close-btn {
  color: var(--color-text-muted);
  font-size: 24px;
  line-height: 1;
  padding: 0 6px;
}

.close-btn:hover {
  color: var(--color-text-main);
}

/* CARD BODY */
.card-body {
  padding: var(--spacing-xl);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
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

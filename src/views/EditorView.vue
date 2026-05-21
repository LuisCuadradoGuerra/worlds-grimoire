<script setup lang="ts">
import { ref } from 'vue';
import GlobalHeader from '../components/GlobalHeader.vue';
import { 
  Search, Eye, User, MapPin, Shield, Plus, 
  Folder, SortAsc, Users, Building, LayoutList 
} from 'lucide-vue-next';

// --- DATOS SIMULADOS ---
const allDocuments = [
  { id: '1', title: 'El Ojo de Pirric', type: 'Objeto', icon: Eye },
  { id: '2', title: 'Pirric Pedrada', type: 'Personaje', icon: User },
  { id: '3', title: 'TODO:', type: 'Tarea', icon: LayoutList },
  { id: '4', title: 'Cascadas del Purgatorio', type: 'Lore', icon: MapPin },
  { id: '5', title: 'Los Pasillos de Piedra', type: 'Ubicación', icon: MapPin },
  { id: '6', title: 'Gar\'Alal', type: 'Personaje', icon: User },
  { id: '7', title: 'El Puente Níveo', type: 'Infraestructura', icon: Shield },
];

const openCards = ref([
  {
    id: '2',
    title: 'Pirric Pedrada',
    type: 'Character',
    icon: User,
    aliases: ['Pirric'],
    properties: [
      { key: 'Edad', value: '87' },
      { key: 'Item', value: 'El Ojo de...' }
    ],
    image: 'https://images.unsplash.com/photo-1599839619722-39751411ea63?q=80&w=400&auto=format&fit=crop', // Dwarf placeholder
    content: `Hijo de la familia real enana de TODO, fue una deshonra para su familia...\n\nUna misión de aventureros se internaron en el castillo...`,
    hasCharacterSheet: true
  },
  {
    id: '4',
    title: 'Cascadas del Purgatorio',
    type: 'Lore',
    icon: MapPin,
    aliases: [],
    properties: [],
    image: 'https://images.unsplash.com/photo-1589417258380-085e65ce43ba?q=80&w=400&auto=format&fit=crop', // Sword placeholder
    content: `La historia para esta localización consiste en un camino de peregrinaje para todos aquellos que quieran purgar sus vidas del miedo...`,
    hasCharacterSheet: false
  }
]);

const searchQuery = ref('');

// --- FUNCIONES ---
const openDocument = (doc: any) => {
  // Evitar abrir duplicados
  if (!openCards.value.find(c => c.id === doc.id)) {
    openCards.value.push({
      ...doc,
      aliases: [],
      properties: [],
      content: 'Contenido vacío...',
      hasCharacterSheet: false
    });
  }
};

const closeCard = (id: string) => {
  openCards.value = openCards.value.filter(c => c.id !== id);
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
            v-for="doc in allDocuments" 
            :key="doc.id" 
            class="document-item"
            :class="{ active: openCards.some(c => c.id === doc.id) }"
            @click="openDocument(doc)"
          >
            <component :is="doc.icon" :size="16" class="doc-icon" />
            <span class="doc-title">{{ doc.title }}</span>
          </div>
        </div>

        <button class="new-doc-btn">
          <Plus :size="16" />
          <span>Nuevo documento</span>
        </button>

        <div class="sidebar-filters">
          <button title="Carpetas"><Folder :size="16" /></button>
          <button title="Alfabético"><SortAsc :size="16" /></button>
          <button title="Personajes"><Users :size="16" /></button>
          <button title="Ciudades"><Building :size="16" /></button>
          <button title="Tipos"><LayoutList :size="16" /></button>
        </div>
      </aside>

      <!-- ÁREA PRINCIPAL (TARJETAS) -->
      <main class="cards-area">
        <div v-for="card in openCards" :key="card.id" class="editor-card">
          
          <header class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">{{ card.title }}</h2>
              <div class="card-meta">
                <span class="card-type">
                  <component :is="card.icon" :size="14" />
                  {{ card.type }}
                </span>
                <button class="close-btn" @click="closeCard(card.id)">×</button>
              </div>
            </div>
            
            <div class="aliases-section">
              <span class="label">⟳ Aliases</span>
              <div class="alias-tags">
                <span v-for="(alias, index) in card.aliases" :key="index" class="alias-tag">
                  {{ alias }} <button>×</button>
                </span>
                <button class="add-btn">+ Añadir</button>
              </div>
            </div>
          </header>

          <div class="card-body">
            <!-- Properties & Image Row -->
            <div class="top-row" :class="{ 'has-image': card.image }">
              <div class="properties-section">
                <div v-for="(prop, index) in card.properties" :key="index" class="property-row">
                  <span class="prop-key">⟳ {{ prop.key }}</span>
                  <div class="prop-value">{{ prop.value }}</div>
                </div>
                <button class="add-prop-btn">+ Añadir propiedad</button>
              </div>
              
              <div v-if="card.image" class="image-section">
                <img :src="card.image" :alt="card.title" />
              </div>
            </div>

            <!-- Text Content -->
            <div class="text-section">
              <h3 class="section-title">Texto</h3>
              <div class="rich-text-editor">
                <h2>{{ card.title }}</h2>
                <p>{{ card.content }}</p>
              </div>
            </div>

            <!-- Character Sheet (Conditional) -->
            <div v-if="card.hasCharacterSheet" class="character-sheet-section">
              <h3 class="section-title">Hoja de personaje</h3>
              <div class="sheet-card">
                <h4>Nombre del personaje</h4>
                <div class="sheet-stats">
                  <span class="stat">Nivel: <span class="val">8</span></span>
                  <span class="stat">Clase: <span class="val">Druida</span></span>
                  <span class="stat">Subclase: <span class="val">Círculo de las Estrellas</span></span>
                  <span class="stat">Especie: <span class="val">Enano</span></span>
                </div>
                <div class="sheet-stats mt">
                  <span class="stat">Alineamiento: <span class="val">Caótico Bueno</span></span>
                </div>
              </div>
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

.new-doc-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  border-top: 1px solid var(--color-border);
}

.new-doc-btn:hover {
  color: var(--color-text-main);
}

.sidebar-filters {
  display: flex;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-top: 1px solid var(--color-border);
  background-color: var(--color-bg-surface);
}

.sidebar-filters button {
  color: var(--color-text-muted);
  padding: 4px;
  border-radius: 4px;
}

.sidebar-filters button:hover {
  color: var(--color-text-main);
  background-color: var(--color-bg-surface-hover);
}

/* CARDS AREA */
.cards-area {
  flex-grow: 1;
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  overflow-x: auto;
  background-color: var(--color-bg-base);
}

/* Custom Scrollbar for horizontal scrolling */
.cards-area::-webkit-scrollbar {
  height: 8px;
}
.cards-area::-webkit-scrollbar-thumb {
  background-color: var(--color-border);
  border-radius: 4px;
}

.editor-card {
  min-width: 600px;
  max-width: 800px;
  flex: 0 0 auto;
  background-color: var(--color-bg-surface);
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.card-header {
  padding: var(--spacing-md) var(--spacing-xl);
  border-bottom: 1px solid var(--color-border);
  background-color: rgba(255, 255, 255, 0.02);
}

.card-title-group {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-sm);
}

.card-title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  margin: 0;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.card-type {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.close-btn {
  color: var(--color-text-muted);
  font-size: 20px;
}

.close-btn:hover {
  color: #ff4d4f;
}

.aliases-section {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-sm);
}

.label {
  color: var(--color-text-muted);
}

.alias-tags {
  display: flex;
  gap: var(--spacing-xs);
  align-items: center;
}

.alias-tag {
  background-color: var(--color-bg-base);
  padding: 2px 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--color-border);
}

.add-btn, .add-prop-btn {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.add-btn:hover, .add-prop-btn:hover {
  color: var(--color-text-main);
}

.card-body {
  padding: var(--spacing-xl);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.top-row {
  display: flex;
  gap: var(--spacing-xl);
}

.properties-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.property-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.prop-key {
  width: 100px;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.prop-value {
  flex: 1;
  background-color: var(--color-bg-base);
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  font-size: var(--font-size-sm);
}

.image-section {
  width: 200px;
  height: 250px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.image-section img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.rich-text-editor {
  line-height: 1.6;
  color: var(--color-text-main);
}

.rich-text-editor h2 {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-xl);
}

.character-sheet-section {
  margin-top: var(--spacing-md);
}

.sheet-card {
  background-color: #fcf1e3; /* Color papel viejo simulando D&D */
  color: #5c1b1b;
  padding: var(--spacing-md);
  border-radius: var(--border-radius-md);
  border: 2px solid #d9c5a5;
  font-family: serif;
}

.sheet-card h4 {
  font-size: var(--font-size-xl);
  font-style: italic;
  margin-bottom: var(--spacing-sm);
  border-bottom: 1px solid #d9c5a5;
  padding-bottom: 4px;
}

.sheet-stats {
  display: flex;
  gap: var(--spacing-md);
  font-weight: bold;
  font-size: var(--font-size-sm);
  color: #a83232;
}

.sheet-stats.mt {
  margin-top: var(--spacing-xs);
}

.sheet-stats .val {
  color: #333;
  font-weight: normal;
}
</style>

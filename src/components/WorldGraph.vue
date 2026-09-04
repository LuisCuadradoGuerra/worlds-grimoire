<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { VueFlow, useVueFlow } from '@vue-flow/core';
import { Search, ZoomIn, ZoomOut, Expand } from 'lucide-vue-next';
import CardNode from './CardNode.vue';
import { useWorldStore } from '../stores/worldStore';
import { ref } from 'vue';

const props = defineProps<{
  selectedTypes?: string[];
}>();

const store = useWorldStore();

// Mapeo de Store Cards a VueFlow Nodes
const graphNodes = computed(() => {
  return store.cards.map(card => ({
    id: card.id,
    type: 'card',
    position: card.position || { x: Math.random() * 500, y: Math.random() * 500 },
    data: { 
      label: card.title, 
      cardType: card.type,
      icon: '' // Optional icon if wanted later
    }
  }));
});

const searchQuery = ref('');

// Filtrado de Nodos basado en la selección
const filteredNodes = computed(() => {
  if (!props.selectedTypes || props.selectedTypes.length === 0) {
    return graphNodes.value;
  }
  return graphNodes.value.filter(n => props.selectedTypes!.includes(n.data.cardType));
});

// Filtrado de Aristas para que solo conecten nodos visibles
const filteredEdges = computed(() => {
  const visibleNodeIds = new Set(filteredNodes.value.map(n => n.id));
  return store.graphEdges.filter(e => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));
});

const { setViewport, fitView, zoomIn, zoomOut, getNodes, onNodeDragStop } = useVueFlow();

const customNodeTypes = {
  card: CardNode,
};

// Al soltar un nodo después de arrastrar, guardamos su nueva posición en el store
onNodeDragStop((event) => {
  const { node } = event;
  store.updateCard(node.id, { position: { x: node.position.x, y: node.position.y } });
});

const handleSearch = () => {
  if (!searchQuery.value) return;
  const targetNode = getNodes.value.find(n => 
    n.data.label.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
  
  if (targetNode) {
    setViewport({ x: -targetNode.position.x + 400, y: -targetNode.position.y + 300, zoom: 1.5 }, { duration: 800 });
  }
};

const handleNodeClick = (event: any) => {
  const node = event.node;
  setViewport({ x: -node.position.x + 400, y: -node.position.y + 300, zoom: 1.5 }, { duration: 800 });
  // Opcional: abrir en el editor automáticamente al hacer click en el grafo
  store.openCardInEditor(node.id);
};

onMounted(() => {
  setTimeout(() => {
    fitView({ duration: 800 });
  }, 100);
});

// Si cambian los nodos de repente (ej: borrando), re-encajar la vista
watch(() => store.cards.length, () => {
  setTimeout(() => fitView({ duration: 800 }), 300);
});
</script>

<template>
  <div class="graph-container">
    <div class="toolbar">
      <h3 class="graph-title">Grafo del mundo</h3>
      <div class="search-box">
        <Search class="icon" :size="16" />
        <input 
          v-model="searchQuery" 
          @keyup.enter="handleSearch"
          type="text" 
          placeholder="Buscar cards..." 
        />
        <button class="icon-btn" @click="fitView({ duration: 800 })">
          <Expand :size="16" />
        </button>
      </div>
    </div>
    
    <div class="vue-flow-wrapper">
      <VueFlow
        :nodes="filteredNodes"
        :edges="filteredEdges"
        :node-types="customNodeTypes"
        :default-viewport="{ zoom: 1 }"
        :min-zoom="0.2"
        :max-zoom="4"
        @node-click="handleNodeClick"
        class="dark-theme-flow"
      >
        <div class="controls-overlay">
          <button @click="zoomIn({ duration: 300 })"><ZoomIn :size="20" /></button>
          <button @click="zoomOut({ duration: 300 })"><ZoomOut :size="20" /></button>
        </div>
      </VueFlow>
    </div>
  </div>
</template>

<style scoped>
.graph-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  height: 600px;
  width: 100%;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.graph-title {
  font-size: var(--font-size-xl);
  font-weight: 500;
  color: var(--color-text-main);
}

.search-box {
  display: flex;
  align-items: center;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-xs) var(--spacing-sm);
  gap: var(--spacing-sm);
}

.search-box input {
  background: transparent;
  border: none;
  color: var(--color-text-main);
  outline: none;
  font-family: var(--font-family-base);
  width: 200px;
}

.search-box .icon {
  color: var(--color-text-muted);
}

.icon-btn {
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  color: var(--color-text-main);
}

.vue-flow-wrapper {
  flex-grow: 1;
  background: radial-gradient(circle at center, var(--color-bg-surface) 0%, var(--color-bg-base) 100%);
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--color-border);
  overflow: hidden;
  position: relative;
}

.controls-overlay {
  position: absolute;
  bottom: var(--spacing-md);
  left: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  z-index: 10;
}

.controls-overlay button {
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  width: 36px;
  height: 36px;
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
  transition: all var(--transition-fast);
}

.controls-overlay button:hover {
  background-color: var(--color-bg-surface-hover);
  border-color: var(--color-primary);
}

/* Customizing Vue Flow defaults for dark theme */
:deep(.vue-flow__edge-path) {
  stroke-width: 2;
}
</style>

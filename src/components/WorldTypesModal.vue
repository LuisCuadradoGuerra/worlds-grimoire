<script setup lang="ts">
import { ref, watch } from 'vue';
import { X, Check } from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
  selectedTypes: string[];
}>();

const emit = defineEmits(['close', 'updateTypes']);

const availableTypes = [
  'Ubicación',
  'Personaje',
  'Infraestructura',
  'Objeto Mágico',
  'Evento',
  'Facción',
  'Especie'
];

// Mantenemos una copia local para no mutar los props directamente
const localSelectedTypes = ref<string[]>([...props.selectedTypes]);

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    localSelectedTypes.value = [...props.selectedTypes];
  }
});

const toggleType = (type: string) => {
  const index = localSelectedTypes.value.indexOf(type);
  if (index > -1) {
    localSelectedTypes.value.splice(index, 1);
  } else {
    localSelectedTypes.value.push(type);
  }
};

const handleClose = () => {
  emit('close');
};

const applyFilter = () => {
  emit('updateTypes', localSelectedTypes.value);
  emit('close');
};

const clearFilter = () => {
  localSelectedTypes.value = [];
  emit('updateTypes', localSelectedTypes.value);
  emit('close');
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Filtrar por Tipos</h2>
        <button class="close-btn" @click="handleClose">
          <X :size="20" />
        </button>
      </div>

      <div class="modal-body">
        <p class="subtitle">Selecciona los tipos de tarjetas que quieres ver en el grafo. Si no seleccionas ninguno, se mostrarán todos.</p>
        
        <div class="types-grid">
          <button 
            v-for="type in availableTypes" 
            :key="type"
            class="type-pill"
            :class="{ active: localSelectedTypes.includes(type) }"
            @click="toggleType(type)"
          >
            <div class="checkbox">
              <Check v-if="localSelectedTypes.includes(type)" :size="14" />
            </div>
            <span>{{ type }}</span>
          </button>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn-secondary" @click="clearFilter">Limpiar filtros</button>
        <button class="btn-primary" @click="applyFilter">Aplicar</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-xl);
  width: 100%;
  max-width: 450px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  color: var(--color-text-main);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--color-border);
}

.modal-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s, color 0.2s;
}

.close-btn:hover {
  background-color: var(--color-bg-surface-hover);
  color: var(--color-text-main);
}

.modal-body {
  padding: 24px;
}

.subtitle {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  margin-bottom: 24px;
  line-height: 1.5;
}

.types-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  padding: 12px 16px;
  border-radius: var(--border-radius-md);
  color: var(--color-text-main);
  font-size: 0.95rem;
  transition: all 0.2s;
  width: 100%;
  text-align: left;
}

.type-pill:hover {
  background-color: var(--color-bg-surface-hover);
  border-color: var(--color-primary);
}

.type-pill.active {
  border-color: var(--color-primary);
  background-color: rgba(138, 43, 226, 0.1); /* fallback opacity over surface */
}

/* Specific logic if variables exist for primary-with-opacity */
[data-theme="claro"] .type-pill.active { background-color: rgba(163, 177, 138, 0.1); }
[data-theme="morado"] .type-pill.active { background-color: rgba(192, 132, 252, 0.1); }
[data-theme="verde"] .type-pill.active { background-color: rgba(74, 222, 128, 0.1); }
[data-theme="azul"] .type-pill.active { background-color: rgba(96, 165, 250, 0.1); }
[data-theme="rosa"] .type-pill.active { background-color: rgba(244, 114, 182, 0.1); }

.checkbox {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.type-pill.active .checkbox {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-secondary, .btn-primary {
  padding: 10px 16px;
  border-radius: var(--border-radius-md);
  font-weight: 500;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.btn-secondary {
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
}

.btn-secondary:hover {
  background-color: var(--color-bg-surface-hover);
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
  border: none;
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
}
</style>

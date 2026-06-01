<script setup lang="ts">
import { ref } from 'vue';
import { X, CheckCircle2 } from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
  currentTheme: string;
}>();

const emit = defineEmits(['close', 'selectTheme']);

const themes = [
  { id: 'oscuro', name: 'Oscuro', color: '#181a20' },
  { id: 'claro', name: 'Claro', color: '#fdfdfd' },
  { id: 'morado', name: 'Morado', color: '#faf5ff' },
  { id: 'verde', name: 'Verde', color: '#f0fdf4' },
  { id: 'azul', name: 'Azul', color: '#eff6ff' },
  { id: 'rosa', name: 'Rosa', color: '#fdf2f8' },
];

const handleClose = () => {
  emit('close');
};

const selectTheme = (themeId: string) => {
  emit('selectTheme', themeId);
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Tema del Proyecto</h2>
        <button class="close-btn" @click="handleClose">
          <X :size="20" />
        </button>
      </div>

      <div class="modal-body">
        <p class="subtitle">Personaliza la apariencia de tu espacio de trabajo. Los colores pastel ayudan a mantener la concentración y reducir la fatiga visual.</p>
        
        <div class="themes-grid">
          <button 
            v-for="theme in themes" 
            :key="theme.id"
            class="theme-card"
            :class="{ active: currentTheme === theme.id }"
            @click="selectTheme(theme.id)"
          >
            <div class="theme-color-preview" :style="{ backgroundColor: theme.color }">
              <CheckCircle2 v-if="currentTheme === theme.id" class="check-icon" :size="24" />
            </div>
            <span class="theme-name">{{ theme.name }}</span>
          </button>
        </div>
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
  max-width: 500px;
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

.themes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
}

.theme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: var(--border-radius-lg);
  transition: transform 0.2s;
}

.theme-card:hover {
  transform: translateY(-2px);
}

.theme-color-preview {
  width: 100%;
  aspect-ratio: 16/10;
  border-radius: var(--border-radius-md);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.2s;
  box-shadow: var(--shadow-sm);
}

.theme-card.active .theme-color-preview {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-glow);
}

.check-icon {
  color: var(--color-primary);
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
}

.theme-name {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--color-text-main);
}
</style>

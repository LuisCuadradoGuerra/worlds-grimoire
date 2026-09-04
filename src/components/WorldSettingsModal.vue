<script setup lang="ts">
import { ref, watch } from 'vue';
import { X, CircleDollarSign, Asterisk } from 'lucide-vue-next';
import { useWorldStore } from '../stores/worldStore';

const store = useWorldStore();

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits(['close', 'delete']);

const activeTab = ref('general');
const worldName = ref('Irerat');
const worldDescription = ref('');

/**
 * Gestiona el estado del flujo de eliminación del mundo.
 * 0: Estado inicial, muestra el botón de advertencia.
 * 1: Primera confirmación, solicita verificación de la intención.
 * 2: Confirmación final, requiere que el usuario escriba una frase específica.
 */
const deleteStep = ref(0);
const deleteConfirmText = ref('');
const requiredDeleteText = 'Sí, estoy de acuerdo con eliminar mi proyecto';

/**
 * Restablece el flujo de eliminación a su estado inicial y limpia el texto de confirmación.
 */
const resetDeleteFlow = () => {
  deleteStep.value = 0;
  deleteConfirmText.value = '';
};

watch(() => props.isOpen, (newVal) => {
  if (!newVal) {
    resetDeleteFlow();
  }
});

const handleClose = () => {
  emit('close');
};

</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Settings</h2>
        <button class="close-btn" @click="handleClose">
          <X :size="20" />
        </button>
      </div>

      <div class="modal-tabs">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'general' }"
          @click="activeTab = 'general'"
        >
          <Settings class="tab-icon" :size="16" v-if="false" />
          General
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'colaboracion' }"
          @click="activeTab = 'colaboracion'"
        >
          <span class="tab-icon-wrapper">
             Colaboración
            <span class="pro-badge">PRO</span>
          </span>
        </button>
      </div>

      <div class="modal-body" v-if="activeTab === 'general'">
        <button class="monetize-btn">
          <CircleDollarSign :size="16" />
          Monetizar mi trabajo
        </button>

        <div class="section-header">
          <h3>Configuración general</h3>
          <p>Gestiona la información básica de tu mundo</p>
        </div>

        <div class="form-group">
          <label for="worldName">Nombre</label>
          <input 
            type="text" 
            id="worldName" 
            v-model="worldName"
            class="text-input"
          />
          <span class="input-help">El nombre para mostrar de tu mundo</span>
        </div>

        <div class="form-group">
          <label for="worldDescription">Descripción</label>
          <textarea 
            id="worldDescription" 
            v-model="worldDescription"
            class="text-input textarea"
            rows="3"
          ></textarea>
        </div>

        <div class="toggle-section">
          <div class="toggle-info">
            <div class="toggle-title">
              <Asterisk :size="18" />
              Detección de entidades
            </div>
            <p>Detectar automáticamente y sugerir personajes, lugares y otras entidades en tu texto</p>
          </div>
          <label class="switch">
            <input type="checkbox" v-model="store.settings.autoSuggestLinks">
            <span class="slider round"></span>
          </label>
        </div>

        <div class="danger-zone">
          <div class="danger-header">
            <h4>Zona de peligro</h4>
            <p>Acciones irreversibles y destructivas</p>
          </div>

          <div class="delete-flow" v-if="deleteStep === 0">
            <button class="btn-danger" @click="deleteStep = 1">¿Eliminar World?</button>
          </div>

          <div class="delete-flow" v-else-if="deleteStep === 1">
            <p class="delete-warning">¿Estás seguro de que quieres eliminar este mundo?</p>
            <div class="delete-actions">
              <button class="btn-danger" @click="deleteStep = 2">Sí, eliminar</button>
              <button class="btn-secondary" @click="resetDeleteFlow">Cancelar</button>
            </div>
          </div>

          <div class="delete-flow" v-else-if="deleteStep === 2">
            <p class="delete-warning">Para confirmar, escribe: <strong>{{ requiredDeleteText }}</strong></p>
            <input 
              type="text" 
              v-model="deleteConfirmText" 
              class="text-input delete-input"
              :placeholder="requiredDeleteText"
            />
            <div class="delete-actions">
              <button 
                class="btn-danger" 
                :disabled="deleteConfirmText !== requiredDeleteText"
                @click="emit('delete')"
              >
                Confirmar eliminación
              </button>
              <button class="btn-secondary" @click="resetDeleteFlow">Cancelar</button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-body" v-if="activeTab === 'colaboracion'">
        <div class="empty-state">
          <p>Próximamente...</p>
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
  background-color: var(--color-bg-base, #111318);
  border: 1px solid var(--color-border, #2a2d35);
  border-radius: var(--border-radius-xl, 16px);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  color: var(--color-text-main, #e2e8f0);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: var(--color-text-muted, #94a3b8);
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

.modal-tabs {
  display: flex;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border, #2a2d35);
  gap: 20px;
}

.tab-btn {
  background: none;
  border: none;
  color: var(--color-text-muted, #94a3b8);
  padding: 10px 0;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-btn.active {
  color: white;
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: white;
  border-radius: 2px 2px 0 0;
}

.tab-icon-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pro-badge {
  background-color: #d97706; /* Amber/Orange color for PRO */
  color: white;
  font-size: 0.6rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.modal-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.monetize-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: 1px solid var(--color-border, #2a2d35);
  color: var(--color-text-main, #e2e8f0);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  align-self: flex-start;
  transition: background-color 0.2s;
}

.monetize-btn:hover {
  background-color: var(--color-bg-surface-hover);
}

.section-header h3 {
  margin: 0 0 4px 0;
  font-size: 1rem;
  font-weight: 600;
}

.section-header p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-text-muted, #94a3b8);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
}

.text-input {
  background-color: var(--color-bg-base);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 10px 12px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.95rem;
}

.text-input:focus {
  outline: none;
  border-color: var(--color-primary);
  background-color: var(--color-bg-surface);
}

.textarea {
  resize: vertical;
}

.input-help {
  font-size: 0.8rem;
  color: var(--color-text-muted, #94a3b8);
}

.toggle-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 60, 60, 0.2); /* Faint red line before danger zone as per image */
}

.toggle-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.toggle-info p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-text-muted, #94a3b8);
  line-height: 1.4;
}

/* Switch Styles */
.switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.switch input { 
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-border, #2a2d35);
  transition: .4s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
}

input:checked + .slider {
  background-color: var(--color-text-main, #e2e8f0);
}

input:checked + .slider:before {
  background-color: var(--color-bg-base, #111318);
  transform: translateX(20px);
}

.slider.round {
  border-radius: 24px;
}

.slider.round:before {
  border-radius: 50%;
}

.danger-zone {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.danger-header h4 {
  margin: 0 0 4px 0;
  color: #f87171; /* Red color */
  font-size: 1rem;
  font-weight: 500;
}

.danger-header p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-text-muted, #94a3b8);
}

.btn-danger {
  background-color: rgba(248, 113, 113, 0.15);
  border: 1px solid rgba(248, 113, 113, 0.3);
  color: #f87171;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  align-self: flex-start;
}

.btn-danger:hover:not(:disabled) {
  background-color: rgba(248, 113, 113, 0.25);
  border-color: rgba(248, 113, 113, 0.5);
}

.btn-danger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: none;
  border: 1px solid var(--color-border, #2a2d35);
  color: var(--color-text-main, #e2e8f0);
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background-color: var(--color-bg-surface-hover);
}

.delete-flow {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.delete-warning {
  margin: 0;
  font-size: 0.9rem;
  color: #fca5a5;
}

.delete-actions {
  display: flex;
  gap: 12px;
}

.delete-input {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
  color: var(--color-text-muted, #94a3b8);
  font-style: italic;
}
</style>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { CardProperty, PropertyType, ReferenceTargetType, WorldCard } from '../../stores/worldStore';
import { useWorldStore } from '../../stores/worldStore';

const props = defineProps<{
  card: WorldCard;
}>();

const emit = defineEmits<{
  (e: 'add-property', prop: CardProperty): void;
  (e: 'update-property', propId: string, updated: Partial<CardProperty>): void;
  (e: 'delete-property', propId: string): void;
  (e: 'navigate-to-card', targetId: string): void;
}>();

const store = useWorldStore();

const showAddPopover = ref(false);
const newPropName = ref('');
const selectedRefType = ref<ReferenceTargetType>('Personaje');
const selectedRefCardId = ref<string>('');
const isChoosingRefCard = ref(false);

const basicTypes: Array<{ type: PropertyType; label: string; icon: string }> = [
  { type: 'text', label: 'Texto', icon: '📝' },
  { type: 'number', label: 'Número', icon: '🔢' },
  { type: 'date', label: 'Date', icon: '📅' },
  { type: 'select', label: 'Select', icon: '🔽' }
];

const referenceTypes: Array<{ type: ReferenceTargetType; label: string; icon: string }> = [
  { type: 'Personaje', label: 'Personaje', icon: '🧙‍♂️' },
  { type: 'Evento', label: 'Evento', icon: '⚡' },
  { type: 'Lore', label: 'Lore', icon: '📜' },
  { type: 'Ubicación', label: 'Ubicación', icon: '🏰' },
  { type: 'Facción', label: 'Facción', icon: '🛡️' },
  { type: 'Ecología', label: 'Ecología', icon: '🌿' },
  { type: 'Objeto Mágico', label: 'Objeto', icon: '⚔️' }
];

// Cartas disponibles para el tipo de referencia seleccionado
const candidateCards = computed(() => {
  return store.cards.filter(c => c.type === selectedRefType.value && c.id !== props.card.id);
});

const selectBasicType = (t: PropertyType) => {
  if (!newPropName.value.trim()) {
    newPropName.value = t === 'select' ? 'Estado' : t === 'number' ? 'Cantidad' : 'Propiedad';
  }
  const newProp: CardProperty = {
    id: 'prop-' + Date.now(),
    key: newPropName.value.trim(),
    type: t,
    value: t === 'number' ? 0 : t === 'date' ? new Date().toISOString().split('T')[0] : t === 'select' ? 'Opción 1' : '',
    options: t === 'select' ? ['Opción 1', 'Opción 2', 'Opción 3'] : undefined
  };
  emit('add-property', newProp);
  resetPopover();
};

const selectReferenceCategory = (refCat: ReferenceTargetType) => {
  selectedRefType.value = refCat;
  if (!newPropName.value.trim()) {
    newPropName.value = refCat;
  }
  isChoosingRefCard.value = true;
};

const confirmReferenceCard = (targetCard: WorldCard) => {
  const newProp: CardProperty = {
    id: 'prop-' + Date.now(),
    key: newPropName.value.trim() || targetCard.type,
    type: 'reference',
    referenceType: selectedRefType.value,
    referenceCardId: targetCard.id,
    value: targetCard.title
  };
  emit('add-property', newProp);
  resetPopover();
};

const resetPopover = () => {
  showAddPopover.value = false;
  newPropName.value = '';
  isChoosingRefCard.value = false;
  selectedRefCardId.value = '';
};

const handleRefClick = (prop: CardProperty) => {
  if (prop.referenceCardId) {
    emit('navigate-to-card', prop.referenceCardId);
  }
};
</script>

<template>
  <div class="card-properties-section">
    <div class="properties-list">
      <div 
        v-for="prop in card.properties || []" 
        :key="prop.id" 
        class="property-row"
      >
        <!-- Nombre / Clave de la propiedad -->
        <div class="property-key-wrap">
          <span class="prop-icon">
            {{ prop.type === 'reference' ? '🔗' : prop.type === 'number' ? '🔢' : prop.type === 'date' ? '📅' : prop.type === 'select' ? '🔽' : '📝' }}
          </span>
          <span class="property-key">{{ prop.key }}</span>
        </div>

        <!-- Valor según el tipo -->
        <div class="property-value-wrap">
          <!-- Tipo Referencia -->
          <div v-if="prop.type === 'reference'" class="ref-chip-wrapper">
            <span class="reference-chip" @click="handleRefClick(prop)" title="Clic para navegar a esta carta">
              <span class="chip-eye">👁️</span>
              <span class="chip-text">{{ prop.value || 'Sin asignar' }}</span>
              <button 
                type="button" 
                class="chip-delete-btn" 
                @click.stop="emit('delete-property', prop.id)" 
                title="Eliminar propiedad"
              >
                ×
              </button>
            </span>
          </div>

          <!-- Tipo Select -->
          <select 
            v-else-if="prop.type === 'select'"
            :value="prop.value"
            class="property-select"
            @change="e => emit('update-property', prop.id, { value: (e.target as HTMLSelectElement).value })"
          >
            <option v-for="opt in (prop.options || [String(prop.value)])" :key="String(opt)" :value="opt">
              {{ opt }}
            </option>
          </select>

          <!-- Tipo Número -->
          <input 
            v-else-if="prop.type === 'number'"
            type="number"
            :value="prop.value"
            class="property-input prop-input-num"
            @change="e => emit('update-property', prop.id, { value: Number((e.target as HTMLInputElement).value) })"
          />

          <!-- Tipo Date -->
          <input 
            v-else-if="prop.type === 'date'"
            type="date"
            :value="prop.value"
            class="property-input"
            @change="e => emit('update-property', prop.id, { value: (e.target as HTMLInputElement).value })"
          />

          <!-- Tipo Texto estándar -->
          <input 
            v-else
            type="text"
            :value="prop.value"
            class="property-input"
            @change="e => emit('update-property', prop.id, { value: (e.target as HTMLInputElement).value })"
          />

          <!-- Botón de borrar propiedad si no es chip de referencia -->
          <button 
            v-if="prop.type !== 'reference'"
            type="button" 
            class="prop-delete-btn" 
            @click="emit('delete-property', prop.id)" 
            title="Eliminar propiedad"
          >
            ×
          </button>
        </div>
      </div>
    </div>

    <!-- Botón Agregar propiedad y Popover interactivo -->
    <div class="add-property-container">
      <button 
        type="button" 
        class="btn-add-property" 
        @click="showAddPopover = !showAddPopover"
      >
        + Agregar propiedad
      </button>

      <!-- Popover flotante matching imagen 3 -->
      <div v-if="showAddPopover" class="property-popover-menu">
        <div class="popover-header">
          <input 
            v-model="newPropName"
            type="text"
            class="popover-name-input"
            placeholder="Nombre de la propiedad"
            autofocus
          />
          <button type="button" class="popover-close-btn" @click="resetPopover">×</button>
        </div>

        <!-- Si aún no ha seleccionado carta de referencia -->
        <div v-if="!isChoosingRefCard" class="popover-body">
          <div class="popover-section-label">Tipos básicos</div>
          <div class="popover-items-grid">
            <button 
              v-for="bt in basicTypes" 
              :key="bt.type"
              type="button"
              class="popover-type-btn"
              @click="selectBasicType(bt.type)"
            >
              <span class="type-btn-icon">{{ bt.icon }}</span>
              <span class="type-btn-label">{{ bt.label }}</span>
            </button>
          </div>

          <div class="popover-section-label references-heading">Referencias a cartas</div>
          <div class="popover-items-grid">
            <button 
              v-for="rt in referenceTypes" 
              :key="rt.type"
              type="button"
              class="popover-type-btn"
              @click="selectReferenceCategory(rt.type)"
            >
              <span class="type-btn-icon">{{ rt.icon }}</span>
              <span class="type-btn-label">{{ rt.label }}</span>
            </button>
          </div>
        </div>

        <!-- Submenú: Seleccionar la carta concreta para enlazar -->
        <div v-else class="popover-body">
          <div class="popover-submenu-header">
            <button type="button" class="btn-back-link" @click="isChoosingRefCard = false">
              ← Volver a tipos
            </button>
            <span class="submenu-target-tag">{{ selectedRefType }}</span>
          </div>

          <div v-if="candidateCards.length === 0" class="no-cards-hint">
            No hay cartas de tipo "{{ selectedRefType }}" creadas aún.
          </div>
          <div v-else class="candidate-cards-list">
            <div 
              v-for="cand in candidateCards" 
              :key="cand.id" 
              class="candidate-card-item"
              @click="confirmReferenceCard(cand)"
            >
              <span class="cand-title">{{ cand.title }}</span>
              <span class="cand-badge">Enlazar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-properties-section {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  position: relative;
}

.properties-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.property-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.25rem 0;
  font-size: 0.82rem;
}

.property-key-wrap {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 130px;
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.prop-icon {
  font-size: 0.85rem;
  opacity: 0.7;
}

.property-key {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.property-value-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}

.property-input, .property-select {
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 0.82rem;
  width: 100%;
  max-width: 280px;
  outline: none;
  transition: border-color var(--transition-fast);
}

.property-input:focus, .property-select:focus {
  border-color: var(--color-primary);
}

.prop-input-num {
  max-width: 90px;
}

.prop-delete-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: 1.1rem;
  line-height: 1;
  padding: 0 0.25rem;
  transition: color var(--transition-fast);
}

.prop-delete-btn:hover {
  color: #ef4444;
}

/* Chip de Referencia */
.ref-chip-wrapper {
  display: flex;
  align-items: center;
}

.reference-chip {
  background: var(--color-tag-bg);
  border: 1px solid var(--color-tag-border);
  color: var(--color-tag-text);
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.reference-chip:hover {
  background: var(--color-primary-transparent);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.chip-eye {
  font-size: 0.8rem;
}

.chip-delete-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: 0.95rem;
  line-height: 1;
  padding: 0;
  margin-left: 0.15rem;
}

.chip-delete-btn:hover {
  color: #ef4444;
}

/* Botón y Popover + Agregar propiedad */
.add-property-container {
  position: relative;
  margin-top: 0.5rem;
}

.btn-add-property {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0.2rem 0;
  display: inline-flex;
  align-items: center;
  transition: color var(--transition-fast);
}

.btn-add-property:hover {
  color: var(--color-primary);
}

/* Popover Flotante */
.property-popover-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  width: 290px;
  background: var(--color-popover-bg);
  border: 1px solid var(--color-popover-border);
  border-radius: var(--radius-md);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  z-index: 120;
  overflow: hidden;
}

.popover-header {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.65rem;
  border-bottom: 1px solid var(--color-popover-border);
  gap: 0.4rem;
}

.popover-name-input {
  flex: 1;
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 0.3rem 0.5rem;
  font-size: 0.82rem;
  border-radius: var(--radius-sm);
  outline: none;
}

.popover-name-input:focus {
  border-color: var(--color-primary);
}

.popover-close-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0 0.2rem;
}

.popover-body {
  padding: 0.6rem;
  max-height: 280px;
  overflow-y: auto;
}

.popover-section-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--color-text-muted);
  margin-bottom: 0.35rem;
  letter-spacing: 0.5px;
}

.references-heading {
  margin-top: 0.65rem;
}

.popover-items-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem;
}

.popover-type-btn {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-main);
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.5rem;
  font-size: 0.78rem;
  cursor: pointer;
  text-align: left;
  transition: all var(--transition-fast);
}

.popover-type-btn:hover {
  background: var(--color-primary-transparent);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.type-btn-icon {
  font-size: 0.9rem;
}

.type-btn-label {
  font-weight: 500;
}

.popover-submenu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.btn-back-link {
  background: transparent;
  border: none;
  color: var(--color-primary);
  font-size: 0.76rem;
  cursor: pointer;
  padding: 0;
}

.submenu-target-tag {
  font-size: 0.7rem;
  background: var(--color-surface-hover);
  padding: 0.1rem 0.4rem;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
}

.no-cards-hint {
  font-size: 0.76rem;
  color: var(--color-text-muted);
  padding: 0.5rem 0;
  text-align: center;
}

.candidate-cards-list {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.candidate-card-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.35rem 0.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.candidate-card-item:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-transparent);
}

.cand-title {
  font-size: 0.78rem;
  color: var(--color-text-main);
  font-weight: 500;
}

.cand-badge {
  font-size: 0.68rem;
  color: var(--color-primary);
  font-weight: 600;
}
</style>

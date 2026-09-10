<script setup lang="ts">
import { computed } from 'vue';
import type { WorldCard, CardBlock, BlockType } from '../../stores/worldStore';
import TextBlock from './blocks/TextBlock.vue';
import MediaBlock from './blocks/MediaBlock.vue';
import TimelineBlock from './blocks/TimelineBlock.vue';
import CharacterSheetBlock from './blocks/CharacterSheetBlock.vue';

const props = defineProps<{
  card: WorldCard;
}>();

const emit = defineEmits<{
  (e: 'add-block', block: CardBlock): void;
  (e: 'update-block', blockId: string, data: any, title?: string): void;
  (e: 'delete-block', blockId: string): void;
  (e: 'navigate-by-title', title: string): void;
}>();

const blocks = computed(() => props.card.blocks || []);

// Acciones de la barra inferior "Comienza con"
const addBlockOfType = (type: BlockType) => {
  const id = 'blk-' + type + '-' + Date.now();
  let title = 'Nuevo Bloque';
  let initialData: any = {};

  if (type === 'text') {
    title = 'Texto';
    initialData = { content: '' };
  } else if (type === 'media') {
    title = 'Medios';
    initialData = { items: [] };
  } else if (type === 'timeline') {
    title = 'Cronograma';
    initialData = { events: [] };
  } else if (type === 'character_sheet') {
    title = 'Hoja de Personaje (D&D 5e)';
    initialData = {
      level: 1,
      characterClass: 'Guerrero',
      subclass: '',
      species: 'Humano',
      background: 'Soldado',
      alignment: 'Neutral',
      abilityScores: { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 },
      armorClass: 10,
      initiative: 0,
      speed: 30,
      proficiencyBonus: 2,
      hpCurrent: 10,
      hpMax: 10,
      hpTemp: 0,
      hitDice: '1d10',
      deathSaves: { successes: 0, failures: 0 },
      savingThrows: {
        strength: { proficient: false },
        dexterity: { proficient: false },
        constitution: { proficient: false },
        intelligence: { proficient: false },
        wisdom: { proficient: false },
        charisma: { proficient: false }
      },
      skills: {
        'Atletismo': { proficient: false, ability: 'strength' },
        'Percepción': { proficient: false, ability: 'wisdom' }
      },
      attacks: [],
      proficiencies: '',
      notes: ''
    };
  } else if (type === 'note') {
    title = 'Nota Rápida';
    initialData = { content: '' };
  }

  const newBlock: CardBlock = {
    id,
    type,
    title,
    data: initialData
  };

  emit('add-block', newBlock);
};

// Plantillas Guiadas
const applyCharacterTemplate = () => {
  addBlockOfType('text');
  addBlockOfType('character_sheet');
  addBlockOfType('media');
};

const applyFreeTemplate = () => {
  addBlockOfType('text');
};
</script>

<template>
  <div class="card-blocks-section">
    <!-- Lista de Bloques Modulares -->
    <div class="blocks-container">
      <div v-for="block in blocks" :key="block.id" class="block-wrapper">
        <!-- Bloque de Texto o Nota -->
        <TextBlock
          v-if="block.type === 'text' || block.type === 'note'"
          :block="block"
          :card-id="card.id"
          @update="(data, title) => emit('update-block', block.id, data, title)"
          @delete="() => emit('delete-block', block.id)"
          @navigate="title => emit('navigate-by-title', title)"
        />

        <!-- Bloque de Medios -->
        <MediaBlock
          v-else-if="block.type === 'media'"
          :block="block"
          :card-id="card.id"
          @update="(data, title) => emit('update-block', block.id, data, title)"
          @delete="() => emit('delete-block', block.id)"
        />

        <!-- Bloque de Cronograma -->
        <TimelineBlock
          v-else-if="block.type === 'timeline'"
          :block="block"
          :card-id="card.id"
          @update="(data, title) => emit('update-block', block.id, data, title)"
          @delete="() => emit('delete-block', block.id)"
        />

        <!-- Bloque de Hoja de Personaje -->
        <CharacterSheetBlock
          v-else-if="block.type === 'character_sheet'"
          :block="block"
          :card-id="card.id"
          @update="(data, title) => emit('update-block', block.id, data, title)"
          @delete="() => emit('delete-block', block.id)"
        />
      </div>
    </div>

    <!-- Barra inferior "Comienza con" y "Plantillas Guiadas" matching imagen 2 -->
    <div class="blocks-bottom-toolbar">
      <!-- Fila 1: Comienza con -->
      <div class="toolbar-row">
        <span class="toolbar-label">Comienza con</span>
        <div class="toolbar-buttons-group">
          <button type="button" class="toolbar-btn" @click="addBlockOfType('text')">
            <span class="btn-icon">📝</span>
            <span class="btn-text">Texto</span>
          </button>
          <button type="button" class="toolbar-btn" @click="addBlockOfType('media')">
            <span class="btn-icon">🖼️</span>
            <span class="btn-text">Medios</span>
          </button>
          <button type="button" class="toolbar-btn" @click="addBlockOfType('timeline')">
            <span class="btn-icon">⏳</span>
            <span class="btn-text">Cronograma</span>
          </button>
          <button type="button" class="toolbar-btn highlight-sheet-btn" @click="addBlockOfType('character_sheet')">
            <span class="btn-icon">📜</span>
            <span class="btn-text">Hoja de personaje</span>
          </button>
          <button type="button" class="toolbar-btn" @click="addBlockOfType('note')">
            <span class="btn-icon">📌</span>
            <span class="btn-text">Nota</span>
          </button>
        </div>
      </div>

      <!-- Fila 2: Plantillas Guiadas -->
      <div class="toolbar-row">
        <span class="toolbar-label">Plantillas Guiadas</span>
        <div class="toolbar-buttons-group">
          <button type="button" class="toolbar-btn template-btn" @click="applyCharacterTemplate">
            <span class="btn-icon">🧙‍♂️</span>
            <span class="btn-text">Personaje</span>
          </button>
          <button type="button" class="toolbar-btn template-btn" @click="applyFreeTemplate">
            <span class="btn-icon">📄</span>
            <span class="btn-text">Libre</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-blocks-section {
  padding: 1rem;
  background: var(--color-surface);
  flex: 1;
}

.blocks-container {
  display: flex;
  flex-direction: column;
}

.block-wrapper {
  margin-bottom: 0.25rem;
}

/* Barra inferior "Comienza con" y "Plantillas Guiadas" */
.blocks-bottom-toolbar {
  margin-top: 1rem;
  padding: 0.85rem;
  background: var(--color-surface-hover);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.toolbar-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.toolbar-label {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-text-muted);
  width: 130px;
  flex-shrink: 0;
  letter-spacing: 0.5px;
}

.toolbar-buttons-group {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
  flex: 1;
}

.toolbar-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 0.3rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: 0.76rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.toolbar-btn:hover {
  background: var(--color-primary-transparent);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.highlight-sheet-btn {
  border-color: var(--color-parchment-accent, var(--color-primary));
  color: var(--color-parchment-accent, var(--color-text-main));
}

.highlight-sheet-btn:hover {
  background: var(--color-parchment-bg);
  border-color: var(--color-parchment-border);
}

.template-btn {
  background: rgba(255, 255, 255, 0.03);
}

.btn-icon {
  font-size: 0.85rem;
}

.btn-text {
  white-space: nowrap;
}
</style>

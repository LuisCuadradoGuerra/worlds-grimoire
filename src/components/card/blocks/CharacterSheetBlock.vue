<script setup lang="ts">
import { ref } from 'vue';
import type { CardBlock, CharacterSheetData, CharacterAttack } from '../../../stores/worldStore';

const props = defineProps<{
  block: CardBlock;
  cardId: string;
}>();

const emit = defineEmits<{
  (e: 'update', data: any, title?: string): void;
  (e: 'delete'): void;
}>();

// Datos de la ficha con fallback seguro
const defaultData: CharacterSheetData = {
  level: 1,
  characterClass: 'Guerrero',
  subclass: 'Campeón',
  species: 'Humano',
  background: 'Soldado',
  alignment: 'Neutral',
  abilityScores: {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10
  },
  armorClass: 10,
  initiative: 0,
  speed: 30,
  proficiencyBonus: 2,
  hpCurrent: 10,
  hpMax: 10,
  hpTemp: 0,
  hitDice: '1d10',
  deathSaves: {
    successes: 0,
    failures: 0
  },
  savingThrows: {
    strength: { proficient: false },
    dexterity: { proficient: false },
    constitution: { proficient: false },
    intelligence: { proficient: false },
    wisdom: { proficient: false },
    charisma: { proficient: false }
  },
  skills: {
    'Acrobacias': { proficient: false, ability: 'dexterity' },
    'Atletismo': { proficient: false, ability: 'strength' },
    'Conocimiento Arcano': { proficient: false, ability: 'intelligence' },
    'Engaño': { proficient: false, ability: 'charisma' },
    'Historia': { proficient: false, ability: 'intelligence' },
    'Interpretación': { proficient: false, ability: 'charisma' },
    'Intimidación': { proficient: false, ability: 'charisma' },
    'Investigación': { proficient: false, ability: 'intelligence' },
    'Juego de Manos': { proficient: false, ability: 'dexterity' },
    'Medicina': { proficient: false, ability: 'wisdom' },
    'Naturaleza': { proficient: false, ability: 'intelligence' },
    'Percepción': { proficient: false, ability: 'wisdom' },
    'Perspicacia': { proficient: false, ability: 'wisdom' },
    'Persuasión': { proficient: false, ability: 'charisma' },
    'Religión': { proficient: false, ability: 'intelligence' },
    'Sigilo': { proficient: false, ability: 'dexterity' },
    'Supervivencia': { proficient: false, ability: 'wisdom' },
    'Trato con Animales': { proficient: false, ability: 'wisdom' }
  },
  attacks: [
    { id: 'atk-init', name: 'Espada Larga', bonus: '+4', damage: '1d8+2 cortante', type: 'Cuerpo a cuerpo' }
  ],
  proficiencies: 'Armaduras: Todas. Armas: Marciales. Idiomas: Común.',
  notes: ''
};

const sheet = ref<CharacterSheetData>({
  ...defaultData,
  ...props.block.data,
  abilityScores: { ...defaultData.abilityScores, ...(props.block.data?.abilityScores || {}) },
  deathSaves: { ...defaultData.deathSaves, ...(props.block.data?.deathSaves || {}) },
  savingThrows: { ...defaultData.savingThrows, ...(props.block.data?.savingThrows || {}) },
  skills: { ...defaultData.skills, ...(props.block.data?.skills || {}) },
  attacks: props.block.data?.attacks || defaultData.attacks
});

const isEditingTitle = ref(false);
const titleInput = ref(props.block.title);
const isEditMode = ref(false);

// Secciones colapsables
const openSections = ref({
  savingThrows: true,
  skills: true,
  attacks: true,
  proficiencies: false,
  notes: false
});

const toggleSection = (sectionKey: keyof typeof openSections.value) => {
  openSections.value[sectionKey] = !openSections.value[sectionKey];
};

const syncUpdate = () => {
  emit('update', { ...sheet.value });
};

const saveTitle = () => {
  isEditingTitle.value = false;
  if (titleInput.value.trim() !== props.block.title) {
    emit('update', sheet.value, titleInput.value.trim());
  }
};

// Cálculo de modificador D&D estándar
const getModifier = (score: number): number => {
  return Math.floor((score - 10) / 2);
};

const formatModifier = (mod: number): string => {
  return mod >= 0 ? `+${mod}` : `${mod}`;
};

// Salvaciones contra la muerte
const toggleDeathSaveSuccess = (index: number) => {
  if (sheet.value.deathSaves.successes === index) {
    sheet.value.deathSaves.successes = index - 1;
  } else {
    sheet.value.deathSaves.successes = index;
  }
  syncUpdate();
};

const toggleDeathSaveFailure = (index: number) => {
  if (sheet.value.deathSaves.failures === index) {
    sheet.value.deathSaves.failures = index - 1;
  } else {
    sheet.value.deathSaves.failures = index;
  }
  syncUpdate();
};

// Ataques
const newAttackName = ref('');
const newAttackBonus = ref('');
const newAttackDamage = ref('');
const newAttackType = ref('');
const showAddAttackForm = ref(false);

const addAttack = () => {
  if (!newAttackName.value.trim()) return;
  const atk: CharacterAttack = {
    id: 'atk-' + Date.now(),
    name: newAttackName.value.trim(),
    bonus: newAttackBonus.value.trim() || '+0',
    damage: newAttackDamage.value.trim() || '1d6',
    type: newAttackType.value.trim() || 'Cuerpo a cuerpo'
  };
  sheet.value.attacks.push(atk);
  newAttackName.value = '';
  newAttackBonus.value = '';
  newAttackDamage.value = '';
  newAttackType.value = '';
  showAddAttackForm.value = false;
  syncUpdate();
};

const removeAttack = (id: string) => {
  sheet.value.attacks = sheet.value.attacks.filter(a => a.id !== id);
  syncUpdate();
};

const abilityLabels: Record<string, { label: string; short: string }> = {
  strength: { label: 'Fuerza', short: 'FUE' },
  dexterity: { label: 'Destreza', short: 'DES' },
  constitution: { label: 'Constitución', short: 'CON' },
  intelligence: { label: 'Inteligencia', short: 'INT' },
  wisdom: { label: 'Sabiduría', short: 'SAB' },
  charisma: { label: 'Carisma', short: 'CAR' }
};

// Bonificador de salvación con competencia
const getSaveBonus = (abilityKey: string): number => {
  const score = (sheet.value.abilityScores as any)[abilityKey] || 10;
  let bonus = getModifier(score);
  if (sheet.value.savingThrows[abilityKey]?.proficient) {
    bonus += sheet.value.proficiencyBonus || 2;
  }
  return bonus;
};

// Bonificador de habilidad con competencia
const getSkillBonus = (skillName: string): number => {
  const skill = sheet.value.skills[skillName];
  if (!skill) return 0;
  const score = (sheet.value.abilityScores as any)[skill.ability] || 10;
  let bonus = getModifier(score);
  if (skill.proficient) {
    bonus += sheet.value.proficiencyBonus || 2;
  }
  return bonus;
};
</script>

<template>
  <div class="card-modular-block character-sheet-block">
    <!-- Header del bloque con estética pergamino -->
    <div class="sheet-block-header">
      <div class="sheet-header-left">
        <span class="sheet-icon">📜</span>
        <input
          v-if="isEditingTitle"
          v-model="titleInput"
          type="text"
          class="sheet-title-input"
          @blur="saveTitle"
          @keyup.enter="saveTitle"
          autofocus
        />
        <h4 v-else class="sheet-title" @click="isEditingTitle = true">
          {{ block.title || 'Ficha de Personaje' }}
          <span class="edit-hint">✏️</span>
        </h4>
      </div>

      <div class="sheet-header-actions">
        <button 
          type="button" 
          class="sheet-mode-btn"
          :class="{ active: isEditMode }"
          @click="isEditMode = !isEditMode"
        >
          {{ isEditMode ? '💾 Guardar vista' : '⚙️ Editar valores' }}
        </button>
        <button 
          type="button" 
          class="sheet-mode-btn delete-btn" 
          @click="emit('delete')"
          title="Eliminar hoja de personaje"
        >
          🗑️
        </button>
      </div>
    </div>

    <!-- Contenedor estilo pergamino / D&D 5e -->
    <div class="sheet-parchment-body">
      <!-- 1. Fila de Información General (Clase, Nivel, Especie, etc.) -->
      <div class="char-header-grid">
        <div class="char-field">
          <label class="field-label">Clase y Nivel</label>
          <div v-if="isEditMode" class="field-edit-row">
            <input v-model="sheet.characterClass" class="sheet-input" placeholder="Clase" @change="syncUpdate" />
            <input v-model.number="sheet.level" type="number" min="1" max="20" class="sheet-input sheet-input-num" @change="syncUpdate" />
          </div>
          <div v-else class="field-display-value">
            {{ sheet.characterClass }} (Nv. {{ sheet.level }})
          </div>
        </div>

        <div class="char-field">
          <label class="field-label">Subclase</label>
          <input v-if="isEditMode" v-model="sheet.subclass" class="sheet-input" @change="syncUpdate" />
          <div v-else class="field-display-value">{{ sheet.subclass || '—' }}</div>
        </div>

        <div class="char-field">
          <label class="field-label">Especie / Raza</label>
          <input v-if="isEditMode" v-model="sheet.species" class="sheet-input" @change="syncUpdate" />
          <div v-else class="field-display-value">{{ sheet.species || '—' }}</div>
        </div>

        <div class="char-field">
          <label class="field-label">Trasfondo</label>
          <input v-if="isEditMode" v-model="sheet.background" class="sheet-input" @change="syncUpdate" />
          <div v-else class="field-display-value">{{ sheet.background || '—' }}</div>
        </div>

        <div class="char-field">
          <label class="field-label">Alineamiento</label>
          <input v-if="isEditMode" v-model="sheet.alignment" class="sheet-input" @change="syncUpdate" />
          <div v-else class="field-display-value">{{ sheet.alignment || '—' }}</div>
        </div>
      </div>

      <!-- 2. Puntuaciones de Característica (6 cajas clásicas) -->
      <div class="ability-scores-container">
        <div 
          v-for="(meta, key) in abilityLabels" 
          :key="key" 
          class="ability-score-card"
        >
          <span class="ability-name">{{ meta.short }}</span>
          <div class="ability-modifier-display">
            {{ formatModifier(getModifier((sheet.abilityScores as any)[key])) }}
          </div>
          <div class="ability-base-box">
            <input 
              v-if="isEditMode"
              v-model.number="(sheet.abilityScores as any)[key]" 
              type="number" 
              min="1" 
              max="30"
              class="ability-base-input"
              @change="syncUpdate"
            />
            <span v-else class="ability-base-val">
              {{ (sheet.abilityScores as any)[key] }}
            </span>
          </div>
        </div>
      </div>

      <!-- 3. Cajas de Combate y Estadísticas Rápidas -->
      <div class="combat-stats-grid">
        <div class="combat-stat-box">
          <span class="combat-stat-label">Clase Armadura</span>
          <input v-if="isEditMode" v-model.number="sheet.armorClass" type="number" class="combat-stat-input" @change="syncUpdate" />
          <span v-else class="combat-stat-value shield-val">🛡️ {{ sheet.armorClass }}</span>
        </div>

        <div class="combat-stat-box">
          <span class="combat-stat-label">Iniciativa</span>
          <input v-if="isEditMode" v-model.number="sheet.initiative" type="number" class="combat-stat-input" @change="syncUpdate" />
          <span v-else class="combat-stat-value">⚡ {{ formatModifier(sheet.initiative) }}</span>
        </div>

        <div class="combat-stat-box">
          <span class="combat-stat-label">Velocidad</span>
          <div v-if="isEditMode" class="combat-edit-wrap">
            <input v-model.number="sheet.speed" type="number" class="combat-stat-input" @change="syncUpdate" />
            <span class="combat-unit">ft</span>
          </div>
          <span v-else class="combat-stat-value">🏃 {{ sheet.speed }} ft</span>
        </div>

        <div class="combat-stat-box">
          <span class="combat-stat-label">Competencia</span>
          <input v-if="isEditMode" v-model.number="sheet.proficiencyBonus" type="number" class="combat-stat-input" @change="syncUpdate" />
          <span v-else class="combat-stat-value">⭐ +{{ sheet.proficiencyBonus }}</span>
        </div>
      </div>

      <!-- 4. Puntos de Golpe & Salvaciones contra la Muerte -->
      <div class="hp-and-saves-section">
        <div class="hp-panel">
          <div class="hp-panel-header">
            <span class="hp-title">❤️ Puntos de Golpe</span>
            <span class="hp-fraction">{{ sheet.hpCurrent }} / {{ sheet.hpMax }}</span>
          </div>
          <div class="hp-bar-outer">
            <div 
              class="hp-bar-inner" 
              :style="{ width: Math.min(100, Math.max(0, (sheet.hpCurrent / (sheet.hpMax || 1)) * 100)) + '%' }"
            ></div>
          </div>
          <div class="hp-inputs-row">
            <div class="hp-mini-field">
              <label>Actual</label>
              <input v-model.number="sheet.hpCurrent" type="number" class="hp-num-input" @change="syncUpdate" />
            </div>
            <div class="hp-mini-field">
              <label>Máximo</label>
              <input v-model.number="sheet.hpMax" type="number" class="hp-num-input" @change="syncUpdate" />
            </div>
            <div class="hp-mini-field">
              <label>Temporal</label>
              <input v-model.number="sheet.hpTemp" type="number" class="hp-num-input" @change="syncUpdate" />
            </div>
            <div class="hp-mini-field">
              <label>Dados</label>
              <input v-model="sheet.hitDice" type="text" class="hp-num-input" @change="syncUpdate" />
            </div>
          </div>
        </div>

        <!-- Salvaciones de Muerte -->
        <div class="death-saves-panel">
          <span class="death-saves-title">💀 Salvaciones de Muerte</span>
          
          <div class="death-saves-row">
            <span class="death-saves-label">Éxitos</span>
            <div class="death-circles">
              <span 
                v-for="i in 3" 
                :key="'succ-' + i" 
                class="death-circle success-circle"
                :class="{ filled: sheet.deathSaves.successes >= i }"
                @click="toggleDeathSaveSuccess(i)"
                title="Marcar éxito"
              ></span>
            </div>
          </div>

          <div class="death-saves-row">
            <span class="death-saves-label">Fallos</span>
            <div class="death-circles">
              <span 
                v-for="i in 3" 
                :key="'fail-' + i" 
                class="death-circle failure-circle"
                :class="{ filled: sheet.deathSaves.failures >= i }"
                @click="toggleDeathSaveFailure(i)"
                title="Marcar fallo"
              ></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 5. Secciones Desplegables (Acordeones D&D) -->
      <div class="sheet-accordions">
        <!-- Tiradas de Salvación -->
        <div class="sheet-accordion-item">
          <div class="accordion-header" @click="toggleSection('savingThrows')">
            <span class="accordion-title">🛡️ Tiradas de Salvación</span>
            <span class="accordion-arrow">{{ openSections.savingThrows ? '▼' : '▶' }}</span>
          </div>
          <div v-show="openSections.savingThrows" class="accordion-content">
            <div class="saves-grid">
              <div 
                v-for="(meta, key) in abilityLabels" 
                :key="'save-' + key"
                class="save-check-card"
              >
                <input 
                  v-model="sheet.savingThrows[key].proficient" 
                  type="checkbox" 
                  class="save-checkbox"
                  @change="syncUpdate" 
                />
                <span class="save-name">{{ meta.label }}</span>
                <span class="save-value">{{ formatModifier(getSaveBonus(key)) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Habilidades -->
        <div class="sheet-accordion-item">
          <div class="accordion-header" @click="toggleSection('skills')">
            <span class="accordion-title">🎯 Habilidades</span>
            <span class="accordion-arrow">{{ openSections.skills ? '▼' : '▶' }}</span>
          </div>
          <div v-show="openSections.skills" class="accordion-content">
            <div class="skills-grid">
              <div 
                v-for="(skill, name) in sheet.skills" 
                :key="'skill-' + name" 
                class="skill-row"
              >
                <input 
                  v-model="skill.proficient" 
                  type="checkbox" 
                  class="skill-checkbox"
                  @change="syncUpdate" 
                />
                <span class="skill-name">{{ name }} <small class="skill-attr">({{ abilityLabels[skill.ability]?.short }})</small></span>
                <span class="skill-bonus">{{ formatModifier(getSkillBonus(name as string)) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Ataques y Conjuros -->
        <div class="sheet-accordion-item">
          <div class="accordion-header" @click="toggleSection('attacks')">
            <span class="accordion-title">⚔️ Ataques y Conjuros</span>
            <span class="accordion-arrow">{{ openSections.attacks ? '▼' : '▶' }}</span>
          </div>
          <div v-show="openSections.attacks" class="accordion-content">
            <div class="attacks-list">
              <div v-for="atk in sheet.attacks" :key="atk.id" class="attack-card">
                <div class="attack-main-info">
                  <span class="attack-name">{{ atk.name }}</span>
                  <span class="attack-badge">{{ atk.type }}</span>
                </div>
                <div class="attack-stats">
                  <span class="atk-bonus">Bono: <strong>{{ atk.bonus }}</strong></span>
                  <span class="atk-dmg">Daño: <strong>{{ atk.damage }}</strong></span>
                </div>
                <button 
                  type="button" 
                  class="atk-delete-btn" 
                  @click="removeAttack(atk.id)"
                  title="Eliminar ataque"
                >
                  ×
                </button>
              </div>
            </div>

            <!-- Formulario para nuevo ataque -->
            <div v-if="showAddAttackForm" class="add-attack-box">
              <input v-model="newAttackName" class="atk-input" placeholder="Nombre (ej: Gran Hacha)" />
              <input v-model="newAttackBonus" class="atk-input" placeholder="Bono (ej: +6)" />
              <input v-model="newAttackDamage" class="atk-input" placeholder="Daño (ej: 1d12+4 cortante)" />
              <input v-model="newAttackType" class="atk-input" placeholder="Tipo (ej: Melé)" />
              <div class="atk-form-btns">
                <button type="button" class="btn-cancel" @click="showAddAttackForm = false">Cancelar</button>
                <button type="button" class="btn-confirm" @click="addAttack">Guardar ataque</button>
              </div>
            </div>
            <button 
              v-else 
              type="button" 
              class="btn-add-attack" 
              @click="showAddAttackForm = true"
            >
              ➕ Añadir ataque o conjuro
            </button>
          </div>
        </div>

        <!-- Competencias e Idiomas -->
        <div class="sheet-accordion-item">
          <div class="accordion-header" @click="toggleSection('proficiencies')">
            <span class="accordion-title">📖 Competencias e Idiomas</span>
            <span class="accordion-arrow">{{ openSections.proficiencies ? '▼' : '▶' }}</span>
          </div>
          <div v-show="openSections.proficiencies" class="accordion-content">
            <textarea 
              v-model="sheet.proficiencies" 
              class="sheet-textarea" 
              rows="3"
              placeholder="Armaduras, armas, herramientas, idiomas..."
              @change="syncUpdate"
            ></textarea>
          </div>
        </div>

        <!-- Notas y Rasgos Especiales -->
        <div class="sheet-accordion-item">
          <div class="accordion-header" @click="toggleSection('notes')">
            <span class="accordion-title">✨ Rasgos y Notas</span>
            <span class="accordion-arrow">{{ openSections.notes ? '▼' : '▶' }}</span>
          </div>
          <div v-show="openSections.notes" class="accordion-content">
            <textarea 
              v-model="sheet.notes" 
              class="sheet-textarea" 
              rows="3"
              placeholder="Habilidades de clase, dotes, trasfondo..."
              @change="syncUpdate"
            ></textarea>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.character-sheet-block {
  background: var(--color-parchment-bg);
  border: 1px solid var(--color-parchment-border);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-md);
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
  color: var(--color-parchment-text);
  font-family: inherit;
}

.sheet-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 0.9rem;
  background: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid var(--color-parchment-border);
}

.sheet-header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.sheet-icon {
  font-size: 1.1rem;
}

.sheet-title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--color-parchment-accent);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.sheet-title-input {
  background: var(--color-surface);
  border: 1px solid var(--color-primary);
  color: var(--color-text-main);
  padding: 0.2rem 0.5rem;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  font-weight: 600;
}

.sheet-header-actions {
  display: flex;
  gap: 0.4rem;
}

.sheet-mode-btn {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  font-size: 0.76rem;
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.sheet-mode-btn:hover {
  background: var(--color-primary);
  color: #ffffff;
  border-color: var(--color-primary);
}

.sheet-mode-btn.active {
  background: var(--color-parchment-accent);
  color: #1a1510;
  font-weight: 600;
}

.sheet-mode-btn.delete-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
}

.sheet-parchment-body {
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* 1. Header Grid */
.char-header-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.6rem;
  background: rgba(0, 0, 0, 0.15);
  padding: 0.6rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-parchment-border);
}

.char-field {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.field-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  color: var(--color-parchment-muted);
  font-weight: 600;
  letter-spacing: 0.5px;
}

.field-display-value {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--color-parchment-accent);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.field-edit-row {
  display: flex;
  gap: 0.3rem;
}

.sheet-input {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  font-size: 0.8rem;
  padding: 0.25rem 0.4rem;
  border-radius: var(--radius-sm);
  width: 100%;
}

.sheet-input-num {
  width: 50px;
}

/* 2. Ability Scores */
.ability-scores-container {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
}

@media (max-width: 600px) {
  .ability-scores-container {
    grid-template-columns: repeat(3, 1fr);
  }
}

.ability-score-card {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--color-parchment-border);
  border-radius: var(--radius-sm);
  text-align: center;
  padding: 0.4rem 0.2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.ability-name {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-parchment-muted);
}

.ability-modifier-display {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-parchment-accent);
  margin: 0.15rem 0;
}

.ability-base-box {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--color-parchment-border);
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-parchment-text);
}

.ability-base-input {
  width: 24px;
  background: transparent;
  border: none;
  text-align: center;
  color: var(--color-parchment-text);
  font-weight: 700;
  font-size: 0.75rem;
}

/* 3. Combat Stats Grid */
.combat-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.combat-stat-box {
  background: rgba(0, 0, 0, 0.18);
  border: 1px solid var(--color-parchment-border);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.combat-stat-label {
  font-size: 0.65rem;
  text-transform: uppercase;
  color: var(--color-parchment-muted);
  font-weight: 600;
}

.combat-stat-value {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--color-parchment-accent);
  margin-top: 0.2rem;
}

.combat-stat-input {
  width: 45px;
  text-align: center;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  font-weight: 700;
  border-radius: var(--radius-sm);
  padding: 0.2rem;
}

.combat-edit-wrap {
  display: flex;
  align-items: center;
  gap: 0.2rem;
}

.combat-unit {
  font-size: 0.7rem;
  color: var(--color-parchment-muted);
}

/* 4. HP and Death Saves */
.hp-and-saves-section {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 0.75rem;
}

@media (max-width: 650px) {
  .hp-and-saves-section {
    grid-template-columns: 1fr;
  }
}

.hp-panel, .death-saves-panel {
  background: rgba(0, 0, 0, 0.18);
  border: 1px solid var(--color-parchment-border);
  border-radius: var(--radius-sm);
  padding: 0.6rem;
}

.hp-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.35rem;
}

.hp-title, .death-saves-title {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-parchment-muted);
}

.hp-fraction {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-parchment-accent);
}

.hp-bar-outer {
  width: 100%;
  height: 8px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.hp-bar-inner {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  transition: width var(--transition-normal);
}

.hp-inputs-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.35rem;
}

.hp-mini-field {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  text-align: center;
}

.hp-mini-field label {
  font-size: 0.62rem;
  text-transform: uppercase;
  color: var(--color-parchment-muted);
}

.hp-num-input {
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  font-size: 0.78rem;
  padding: 0.2rem;
  border-radius: var(--radius-sm);
}

.death-saves-panel {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.death-saves-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.death-saves-label {
  font-size: 0.74rem;
  color: var(--color-parchment-text);
}

.death-circles {
  display: flex;
  gap: 0.4rem;
}

.death-circle {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px solid var(--color-parchment-border);
  cursor: pointer;
  background: rgba(0, 0, 0, 0.2);
  transition: all var(--transition-fast);
}

.success-circle.filled {
  background: #10b981;
  border-color: #10b981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.5);
}

.failure-circle.filled {
  background: #ef4444;
  border-color: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.5);
}

/* 5. Acordeones */
.sheet-accordions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sheet-accordion-item {
  border: 1px solid var(--color-parchment-border);
  border-radius: var(--radius-sm);
  background: rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.accordion-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  user-select: none;
  background: rgba(0, 0, 0, 0.18);
}

.accordion-header:hover {
  background: rgba(0, 0, 0, 0.26);
}

.accordion-title {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-parchment-accent);
}

.accordion-arrow {
  font-size: 0.7rem;
  color: var(--color-parchment-muted);
}

.accordion-content {
  padding: 0.75rem;
}

/* Salvaciones */
.saves-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}

@media (max-width: 550px) {
  .saves-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.save-check-card {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(0, 0, 0, 0.15);
  padding: 0.35rem 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-parchment-border);
}

.save-checkbox, .skill-checkbox {
  cursor: pointer;
  accent-color: var(--color-primary);
}

.save-name {
  font-size: 0.74rem;
  flex: 1;
}

.save-value {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-parchment-accent);
}

/* Skills Grid */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.35rem 0.75rem;
}

@media (max-width: 550px) {
  .skills-grid {
    grid-template-columns: 1fr;
  }
}

.skill-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  padding: 0.2rem 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.05);
}

.skill-name {
  flex: 1;
}

.skill-attr {
  font-size: 0.65rem;
  color: var(--color-parchment-muted);
}

.skill-bonus {
  font-weight: 700;
  color: var(--color-parchment-accent);
}

/* Ataques */
.attacks-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-bottom: 0.5rem;
}

.attack-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(0, 0, 0, 0.18);
  border: 1px solid var(--color-parchment-border);
  padding: 0.45rem 0.65rem;
  border-radius: var(--radius-sm);
  position: relative;
}

.attack-main-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.attack-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-parchment-accent);
}

.attack-badge {
  font-size: 0.65rem;
  color: var(--color-parchment-muted);
}

.attack-stats {
  display: flex;
  gap: 0.8rem;
  font-size: 0.76rem;
}

.atk-delete-btn {
  background: transparent;
  border: none;
  color: var(--color-parchment-muted);
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0 0.2rem;
}

.atk-delete-btn:hover {
  color: #ef4444;
}

.btn-add-attack {
  width: 100%;
  background: rgba(0, 0, 0, 0.2);
  border: 1px dashed var(--color-parchment-border);
  color: var(--color-parchment-text);
  padding: 0.4rem;
  border-radius: var(--radius-sm);
  font-size: 0.78rem;
  cursor: pointer;
}

.btn-add-attack:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.add-attack-box {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.4rem;
  background: rgba(0, 0, 0, 0.2);
  padding: 0.6rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-parchment-border);
}

.atk-input {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  padding: 0.25rem 0.4rem;
  font-size: 0.76rem;
  border-radius: var(--radius-sm);
}

.atk-form-btns {
  grid-column: span 2;
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
  margin-top: 0.2rem;
}

.btn-cancel, .btn-confirm {
  font-size: 0.75rem;
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.btn-cancel {
  background: transparent;
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-muted);
}

.btn-confirm {
  background: var(--color-primary);
  border: 1px solid var(--color-primary);
  color: #ffffff;
}

.sheet-textarea {
  width: 100%;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--color-parchment-border);
  color: var(--color-parchment-text);
  font-family: inherit;
  font-size: 0.8rem;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  resize: vertical;
}
</style>

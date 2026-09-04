<script setup lang="ts">
import { computed } from 'vue';
import { useWorldStore } from '../stores/worldStore';

const props = defineProps<{
  content: string;
}>();

const emit = defineEmits(['link-click']);

const store = useWorldStore();

// Parsea el contenido y devuelve un array de segmentos (texto normal o enlace)
const parsedSegments = computed(() => {
  const segments: Array<{ type: 'text' | 'link'; text: string; targetId?: string; isValid?: boolean }> = [];
  const regex = /\[\[(.*?)\]\]/g;
  
  let lastIndex = 0;
  let match;
  
  while ((match = regex.exec(props.content)) !== null) {
    // Añadir el texto previo al enlace
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: props.content.slice(lastIndex, match.index) });
    }
    
    // Analizar el enlace
    const targetTitle = match[1];
    const targetCard = store.cards.find(c => c.title.toLowerCase() === targetTitle.toLowerCase());
    
    segments.push({
      type: 'link',
      text: targetTitle,
      targetId: targetCard?.id,
      isValid: !!targetCard
    });
    
    lastIndex = regex.lastIndex;
  }
  
  // Añadir el resto del texto
  if (lastIndex < props.content.length) {
    segments.push({ type: 'text', text: props.content.slice(lastIndex) });
  }
  
  return segments;
});

const handleLinkClick = (targetId?: string) => {
  if (targetId) {
    store.openCardInEditor(targetId);
  }
};
</script>

<template>
  <div class="rich-text-renderer">
    <template v-for="(segment, idx) in parsedSegments" :key="idx">
      <span v-if="segment.type === 'text'" class="text-segment" v-html="segment.text.replace(/\n/g, '<br/>')"></span>
      <button 
        v-else 
        class="link-segment" 
        :class="{ 'valid-link': segment.isValid, 'invalid-link': !segment.isValid }"
        @click="handleLinkClick(segment.targetId)"
        :title="segment.isValid ? `Ir a ${segment.text}` : 'La carta no existe todavía'"
      >
        {{ segment.text }}
      </button>
    </template>
  </div>
</template>

<style scoped>
.rich-text-renderer {
  line-height: 1.6;
  color: var(--color-text-main);
  white-space: pre-wrap; /* Respeta los saltos de línea */
}

.text-segment {
  display: inline;
}

.link-segment {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 4px;
  font-weight: 500;
  font-size: 0.95em;
  transition: all var(--transition-fast);
  cursor: pointer;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 2px;
  border: none;
  background: transparent;
  font-family: inherit;
}

.valid-link {
  color: var(--color-primary);
  text-decoration-color: rgba(var(--color-primary-rgb), 0.3);
}

.valid-link:hover {
  background-color: rgba(var(--color-primary-rgb), 0.1);
  text-decoration-color: var(--color-primary);
}

.invalid-link {
  color: #ff4d4f;
  text-decoration-color: rgba(255, 77, 79, 0.3);
  text-decoration-style: dashed;
}

.invalid-link:hover {
  background-color: rgba(255, 77, 79, 0.1);
}
</style>

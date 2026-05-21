<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <div class="custom-node">
    <div class="icon-container">
      <img v-if="data.icon" :src="data.icon" alt="icon" class="node-icon" />
      <div v-else class="fallback-icon"></div>
    </div>
    <span class="node-label">{{ data.label }}</span>
  </div>
</template>

<style scoped>
.custom-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
  cursor: pointer;
  transition: transform var(--transition-fast);
}

.custom-node:hover {
  transform: scale(1.1);
}

.icon-container {
  width: 48px;
  height: 48px;
  border-radius: var(--border-radius-md);
  background-color: var(--color-bg-surface);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.node-icon {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fallback-icon {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
}

.node-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-main);
  background-color: rgba(15, 17, 21, 0.8);
  padding: 2px 8px;
  border-radius: var(--border-radius-sm);
  text-align: center;
  max-width: 100px;
  word-wrap: break-word;
  backdrop-filter: blur(4px);
}
</style>

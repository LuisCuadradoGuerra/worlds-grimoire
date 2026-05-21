<script setup lang="ts">
import { Home, Globe, Book, Feather } from 'lucide-vue-next';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const navigateTo = (path: string) => {
  router.push(path);
};
</script>

<template>
  <header class="top-nav">
    <div class="logo">Worlds Grimoire</div>
    <div class="nav-pill">
      <button 
        :class="{ active: route.path === '/' || route.path === '/world' }" 
        @click="navigateTo('/world')"
      >
        <Home :size="18" />
        <span v-if="route.path === '/' || route.path === '/world'">Inicio</span>
      </button>
      <button 
        :class="{ active: route.path === '/editor' }" 
        @click="navigateTo('/editor')"
      >
        <Globe :size="18" />
        <span v-if="route.path === '/editor'">Mundo</span>
      </button>
      <button 
        :class="{ active: route.path === '/wiki' }" 
        @click="navigateTo('/wiki')"
      >
        <Book :size="18" />
      </button>
      <button 
        :class="{ active: route.path === '/write' }" 
        @click="navigateTo('/write')"
      >
        <Feather :size="18" />
      </button>
    </div>
    <div class="right-actions">
      <button class="comments-btn">Comentarios</button>
      <div class="user-profile">
        <div class="avatar">L</div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) var(--spacing-xl);
  background-color: rgba(15, 17, 21, 0.95);
  border-bottom: 1px solid var(--color-border);
  height: 60px;
}

.logo {
  font-weight: 700;
  font-size: var(--font-size-lg);
  color: var(--color-primary);
  width: 200px;
}

.nav-pill {
  display: flex;
  background-color: var(--color-bg-surface);
  border-radius: var(--border-radius-pill);
  padding: 4px;
  border: 1px solid var(--color-border);
  gap: 4px;
}

.nav-pill button {
  padding: 6px 16px;
  border-radius: var(--border-radius-pill);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--font-size-sm);
  font-weight: 500;
  transition: all var(--transition-fast);
}

.nav-pill button:hover {
  color: var(--color-text-main);
}

.nav-pill button.active {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--color-text-main);
}

.right-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  width: 200px;
  justify-content: flex-end;
}

.comments-btn {
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  padding: 4px 12px;
  border-radius: var(--border-radius-pill);
  font-size: var(--font-size-sm);
}

.user-profile {
  display: flex;
  align-items: center;
}

.avatar {
  width: 32px;
  height: 32px;
  background-color: var(--color-bg-surface-hover);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--font-size-sm);
}
</style>

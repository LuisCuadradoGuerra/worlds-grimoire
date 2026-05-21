<script setup lang="ts">
import { Clock, Briefcase, Settings, Image, Layout, Tag } from 'lucide-vue-next';
import WorldGraph from '../components/WorldGraph.vue';
import GlobalHeader from '../components/GlobalHeader.vue';

const recentCards = [
  { id: 1, title: 'Cascadas del Purgatorio', type: 'Ubicación' },
  { id: 2, title: 'El Puente Viejo', type: 'Infraestructura' },
  { id: 3, title: 'Mapa del Peregrino', type: 'Objeto Mágico' },
];

const managementOptions = [
  { id: 'tipos', label: 'Tipos', icon: Tag },
  { id: 'medios', label: 'Medios', icon: Image },
  { id: 'tema', label: 'Tema', icon: Layout },
  { id: 'config', label: 'Configuración', icon: Settings },
];
</script>

<template>
  <div class="user-world-layout">
    <GlobalHeader />

    <main class="content-container">
      <div class="top-section">
        <div class="greeting-area">
          <h1 class="greeting">Bienvenido</h1>
          <p class="subtitle">¿A dónde te llevará tu imaginación hoy?</p>
          
          <div class="recent-workspaces">
            <h2>Tarjetas recientes</h2>
            <div class="cards-grid">
              <div v-for="card in recentCards" :key="card.id" class="recent-card">
                <div class="card-icon"></div>
                <div class="card-info">
                  <span class="card-title">{{ card.title }}</span>
                  <span class="card-type">{{ card.type }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="management-area">
          <h2>Gestionar</h2>
          <div class="management-grid">
            <button v-for="opt in managementOptions" :key="opt.id" class="manage-btn">
              <component :is="opt.icon" :size="24" class="manage-icon" />
              <span>{{ opt.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="graph-section">
        <WorldGraph />
      </div>
    </main>
  </div>
</template>

<style scoped>
.user-world-layout {
  min-height: 100vh;
  /* Fondo simulado desenfocado */
  background: linear-gradient(rgba(15, 17, 21, 0.85), rgba(15, 17, 21, 0.95)), 
              url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: var(--color-text-main);
  display: flex;
  flex-direction: column;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-xl);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.logo {
  font-weight: 700;
  font-size: var(--font-size-lg);
  color: var(--color-primary);
}

.nav-pill {
  display: flex;
  background-color: var(--color-bg-surface);
  border-radius: var(--border-radius-pill);
  padding: 4px;
  border: 1px solid var(--color-border);
}

.nav-pill button {
  padding: 8px 16px;
  border-radius: var(--border-radius-pill);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
}

.nav-pill button.active {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--color-text-main);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.avatar {
  width: 32px;
  height: 32px;
  background-color: var(--color-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.content-container {
  flex-grow: 1;
  padding: var(--spacing-2xl);
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xl);
}

.top-section {
  display: flex;
  justify-content: space-between;
  gap: var(--spacing-2xl);
  flex-wrap: wrap;
}

.greeting-area {
  flex: 1;
  min-width: 300px;
}

.greeting {
  font-size: var(--font-size-3xl);
  font-weight: 600;
  margin-bottom: var(--spacing-xs);
}

.subtitle {
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-xl);
}

.recent-workspaces h2, .management-area h2 {
  font-size: var(--font-size-lg);
  font-weight: 500;
  margin-bottom: var(--spacing-md);
  color: var(--color-text-main);
}

.cards-grid {
  display: flex;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.recent-card {
  background-color: rgba(24, 26, 32, 0.6);
  backdrop-filter: blur(8px);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-md);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  min-width: 200px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.recent-card:hover {
  background-color: rgba(24, 26, 32, 0.9);
  border-color: var(--color-primary);
  transform: translateY(-2px);
}

.card-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--border-radius-sm);
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
}

.card-info {
  display: flex;
  flex-direction: column;
}

.card-title {
  font-weight: 500;
  font-size: var(--font-size-base);
}

.card-type {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.management-area {
  min-width: 250px;
}

.management-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-sm);
}

.manage-btn {
  background-color: rgba(24, 26, 32, 0.6);
  backdrop-filter: blur(8px);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  color: var(--color-text-main);
  transition: all var(--transition-fast);
}

.manage-btn:hover {
  background-color: rgba(24, 26, 32, 0.9);
  border-color: var(--color-text-muted);
}

.manage-icon {
  color: var(--color-text-muted);
}

.graph-section {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
</style>

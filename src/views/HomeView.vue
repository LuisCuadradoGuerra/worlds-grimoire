<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const irAMiMundo = () => {
  router.push('/world')
}
</script>

<template>
  <main class="home-container">
    <section class="hero-section">
      <h1 class="title">Worlds <span class="highlight">Grimoire</span></h1>
      <p class="subtitle">Forja universos. Almacena tus ideas. Comparte tus mundos.</p>
      
      <div class="actions">
        <button class="btn btn-primary" @click="irAMiMundo">Comenzar a Crear</button>
        <button class="btn btn-secondary">Explorar Biblioteca</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: var(--spacing-xl);
  text-align: center;
}

.hero-section {
  max-width: 800px;
  animation: fadeIn var(--transition-slow);
}

.title {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  margin-bottom: var(--spacing-md);
  letter-spacing: -0.05em;
}

.highlight {
  color: var(--color-primary);
  text-shadow: var(--shadow-glow);
}

.subtitle {
  font-size: var(--font-size-lg);
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-2xl);
  font-weight: 300;
}

.actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}

.btn {
  padding: var(--spacing-sm) var(--spacing-xl);
  border-radius: var(--border-radius-pill);
  font-size: var(--font-size-base);
  font-weight: 500;
  transition: all var(--transition-normal);
}

.btn-primary {
  background-color: var(--color-primary);
  color: var(--color-text-main);
  box-shadow: 0 4px 15px rgba(138, 43, 226, 0.4);
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(138, 43, 226, 0.6);
}

.btn-secondary {
  background-color: transparent;
  color: var(--color-text-main);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover {
  border-color: var(--color-text-main);
  background-color: var(--color-bg-surface-hover);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

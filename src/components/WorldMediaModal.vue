<script setup lang="ts">
import { ref, computed } from 'vue';
import { X, Image as ImageIcon, Video, FileText, Download, Trash2, ExternalLink } from 'lucide-vue-next';

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits(['close']);

const currentTab = ref('todo'); // todo, imagenes, videos, documentos

// Dummy data para simular los medios subidos
const mediaItems = ref([
  { id: 1, type: 'imagen', name: 'Mapa Antigua Era', url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop', size: '2.4 MB', date: '21 May 2026' },
  { id: 2, type: 'imagen', name: 'Boceto Taberna', url: 'https://images.unsplash.com/photo-1579762715111-a6e19c405494?q=80&w=800&auto=format&fit=crop', size: '1.1 MB', date: '19 May 2026' },
  { id: 3, type: 'video', name: 'Animación Cascada', url: '', size: '15.2 MB', date: '15 May 2026' },
  { id: 4, type: 'documento', name: 'Lore_Facciones.pdf', url: '', size: '450 KB', date: '10 May 2026' },
  { id: 5, type: 'imagen', name: 'Retrato de Elian', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop', size: '3.5 MB', date: '05 May 2026' },
  { id: 6, type: 'documento', name: 'Borrador_Cap1.docx', url: '', size: '120 KB', date: '01 May 2026' },
]);

const filteredMedia = computed(() => {
  if (currentTab.value === 'todo') return mediaItems.value;
  return mediaItems.value.filter(item => {
    if (currentTab.value === 'imagenes') return item.type === 'imagen';
    if (currentTab.value === 'videos') return item.type === 'video';
    if (currentTab.value === 'documentos') return item.type === 'documento';
    return true;
  });
});

const handleClose = () => {
  emit('close');
};

const getIconForType = (type: string) => {
  if (type === 'video') return Video;
  if (type === 'documento') return FileText;
  return ImageIcon;
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Biblioteca de Medios</h2>
        <button class="close-btn" @click="handleClose">
          <X :size="20" />
        </button>
      </div>

      <div class="modal-tabs">
        <button :class="{ active: currentTab === 'todo' }" @click="currentTab = 'todo'">Todo</button>
        <button :class="{ active: currentTab === 'imagenes' }" @click="currentTab = 'imagenes'">Imágenes</button>
        <button :class="{ active: currentTab === 'videos' }" @click="currentTab = 'videos'">Vídeos</button>
        <button :class="{ active: currentTab === 'documentos' }" @click="currentTab = 'documentos'">Documentos</button>
      </div>

      <div class="modal-body">
        <div class="media-grid" v-if="filteredMedia.length > 0">
          <div v-for="item in filteredMedia" :key="item.id" class="media-card">
            
            <div class="media-preview" v-if="item.type === 'imagen'">
              <img :src="item.url" :alt="item.name" loading="lazy" />
            </div>
            <div class="media-preview file-preview" v-else>
              <component :is="getIconForType(item.type)" :size="48" class="file-icon" />
            </div>
            
            <div class="media-overlay">
              <div class="media-actions">
                <button class="action-btn" title="Abrir"><ExternalLink :size="16" /></button>
                <button class="action-btn" title="Descargar"><Download :size="16" /></button>
                <button class="action-btn delete-btn" title="Eliminar"><Trash2 :size="16" /></button>
              </div>
            </div>

            <div class="media-info">
              <span class="media-name">{{ item.name }}</span>
              <span class="media-meta">{{ item.size }} • {{ item.date }}</span>
            </div>
          </div>
        </div>
        
        <div class="empty-state" v-else>
          <ImageIcon :size="48" class="empty-icon" />
          <h3>No hay archivos aquí</h3>
          <p>Aún no has subido ningún medio de este tipo.</p>
          <button class="btn-upload">Subir archivo</button>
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
  background-color: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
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
  max-width: 800px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
  color: var(--color-text-main);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background-color: var(--color-bg-surface);
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 6px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: var(--color-bg-surface-hover);
  color: var(--color-text-main);
}

.modal-tabs {
  display: flex;
  padding: 0 24px;
  background-color: var(--color-bg-surface);
  border-bottom: 1px solid var(--color-border);
  gap: 20px;
}

.modal-tabs button {
  background: none;
  border: none;
  color: var(--color-text-muted);
  padding: 12px 0;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
}

.modal-tabs button:hover {
  color: var(--color-text-main);
}

.modal-tabs button.active {
  color: var(--color-text-main);
}

.modal-tabs button.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--color-primary);
  border-radius: 2px 2px 0 0;
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  flex-grow: 1;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.media-card {
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  position: relative;
  transition: transform 0.2s, box-shadow 0.2s;
}

.media-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--color-primary);
}

.media-preview {
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
  background-color: #000;
}

.media-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.media-card:hover .media-preview img {
  transform: scale(1.05);
}

.file-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-bg-surface-hover), var(--color-bg-base));
}

.file-icon {
  color: var(--color-text-muted);
  opacity: 0.5;
}

.media-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  aspect-ratio: 4/3;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.media-card:hover .media-overlay {
  opacity: 1;
}

.media-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-main);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  transform: scale(1.1);
}

.delete-btn:hover {
  background-color: #ef4444;
  border-color: #ef4444;
}

.media-info {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.media-name {
  font-size: 0.9rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.media-meta {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: var(--color-text-muted);
  text-align: center;
}

.empty-icon {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  color: var(--color-text-main);
  font-weight: 500;
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 0.95rem;
}

.btn-upload {
  background-color: var(--color-primary);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: var(--border-radius-md);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-upload:hover {
  background-color: var(--color-primary-hover);
}
</style>

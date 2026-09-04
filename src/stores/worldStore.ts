import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

// Definición de Tipos
export type CardType = 'Personaje' | 'Objeto Mágico' | 'Facción' | 'Ubicación' | 'Infraestructura' | 'Lore' | 'Tarea';

export interface BaseCard {
  id: string;
  title: string;
  type: CardType;
  content: string;
  position?: { x: number; y: number }; // Para guardar la posición en el grafo
}

export interface CharacterCard extends BaseCard {
  type: 'Personaje';
  level: number;
  characterClass: string;
  subclass: string;
  race: string;
  alignment: string;
  age: number;
}

export interface MagicItemCard extends BaseCard {
  type: 'Objeto Mágico';
  weight: number;
  itemLevel: number;
  goldValue: number;
}

export interface FactionCard extends BaseCard {
  type: 'Facción';
  leader: string;
  followers: string;
  philosophy: string;
  history: string;
}

// Unión de todos los tipos posibles
export type WorldCard = BaseCard | CharacterCard | MagicItemCard | FactionCard;

export const useWorldStore = defineStore('world', () => {
  // --- ESTADO ---
  const cards = ref<WorldCard[]>([
    {
      id: '1',
      title: 'Cascadas del Purgatorio',
      type: 'Ubicación',
      content: 'Lugar místico donde el agua fluye hacia arriba. Su nombre viene de los susurros de los ahogados. Cerca se halla la famosa [[Taberna El Descanso]].',
      position: { x: 400, y: 300 }
    },
    {
      id: '2',
      title: 'Pirric Pedrada',
      type: 'Personaje',
      content: 'Hijo de la familia real enana. Posee el legendario [[Ojo de Pirric]].',
      position: { x: 200, y: 150 },
      level: 8,
      characterClass: 'Guerrero',
      subclass: 'Campeón',
      race: 'Enano',
      alignment: 'Caótico Bueno',
      age: 87
    },
    {
      id: '3',
      title: 'Ojo de Pirric',
      type: 'Objeto Mágico',
      content: 'Gema maldita que concede visión verdadera a cambio de un recuerdo.',
      position: { x: 600, y: 150 },
      weight: 0.5,
      itemLevel: 12,
      goldValue: 15000
    },
    {
      id: '4',
      title: 'Taberna El Descanso',
      type: 'Infraestructura',
      content: 'El lugar ideal para descansar tras cruzar el [[Puente Viejo]].',
      position: { x: 550, y: 450 }
    },
    {
      id: '5',
      title: 'Puente Viejo',
      type: 'Infraestructura',
      content: 'Conecta dos mundos. Siempre hay un peaje.',
      position: { x: 250, y: 450 }
    }
  ]);

  // `activeCardsIds` actuará como un historial de acceso (LRU) donde el index 0 es el más reciente. Máximo 4.
  const activeCardsIds = ref<string[]>([]);
  
  // `editorLayout` es la representación visual: array de columnas, donde cada columna es un array de IDs (filas).
  const editorLayout = ref<string[][]>([]);

  const settings = ref({
    autoSuggestLinks: true
  });

  // --- GETTERS ---
  // Calcula los enlaces (Edges) dinámicamente escaneando el contenido de las cartas
  const graphEdges = computed(() => {
    const edges: Array<{ id: string; source: string; target: string; animated: boolean; style: any }> = [];
    
    // RegEx para encontrar coincidencias como [[Nombre de Carta]]
    const linkRegex = /\[\[(.*?)\]\]/g;

    cards.value.forEach(sourceCard => {
      if (!sourceCard.content) return;
      
      let match;
      // Reseteamos el lastIndex
      linkRegex.lastIndex = 0;
      
      while ((match = linkRegex.exec(sourceCard.content)) !== null) {
        const targetTitle = match[1];
        // Buscamos la carta destino por su título (ignorando mayúsculas/minúsculas para ser amigables)
        const targetCard = cards.value.find(c => c.title.toLowerCase() === targetTitle.toLowerCase());
        
        if (targetCard && targetCard.id !== sourceCard.id) {
          // Solo añadimos el edge si no existe ya para evitar duplicados en la visualización
          const edgeId = `e-${sourceCard.id}-${targetCard.id}`;
          if (!edges.some(e => e.id === edgeId)) {
            edges.push({
              id: edgeId,
              source: sourceCard.id,
              target: targetCard.id,
              animated: true,
              style: { stroke: 'var(--color-primary)' }
            });
          }
        }
      }
    });

    return edges;
  });

  // --- ACTIONS ---
  const addCard = (card: WorldCard) => {
    cards.value.push(card);
  };

  const updateCard = (id: string, updatedData: Partial<WorldCard>) => {
    const index = cards.value.findIndex(c => c.id === id);
    if (index !== -1) {
      cards.value[index] = { ...cards.value[index], ...updatedData } as WorldCard;
    }
  };

  const deleteCard = (id: string) => {
    cards.value = cards.value.filter(c => c.id !== id);
    closeCardInEditor(id);
  };

  const getCardById = (id: string) => {
    return cards.value.find(c => c.id === id);
  };

  const cleanEmptyColumns = () => {
    editorLayout.value = editorLayout.value.filter(col => col.length > 0);
  };

  const closeCardInEditor = (id: string) => {
    activeCardsIds.value = activeCardsIds.value.filter(activeId => activeId !== id);
    
    // Remove from layout
    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(cardId => cardId !== id);
    }
    cleanEmptyColumns();
  };

  const openCardInEditor = (id: string) => {
    // Si ya está abierta, la movemos a la primera posición
    if (activeCardsIds.value.includes(id)) {
      activeCardsIds.value = activeCardsIds.value.filter(activeId => activeId !== id);
      activeCardsIds.value.unshift(id); // Reciente
      
      // Eliminarla de su posición actual en el layout
      for (let c = 0; c < editorLayout.value.length; c++) {
        editorLayout.value[c] = editorLayout.value[c].filter(cardId => cardId !== id);
      }
      cleanEmptyColumns();
      
      // Insertarla en la primera posición (col 0, row 0)
      if (editorLayout.value.length === 0) {
        editorLayout.value.push([id]);
      } else {
        editorLayout.value[0].unshift(id);
      }
      return;
    }

    // Si no está abierta, limitamos a 4
    if (activeCardsIds.value.length >= 4) {
      // Eliminar la más antigua (última del array)
      const oldestId = activeCardsIds.value.pop();
      if (oldestId) {
        for (let c = 0; c < editorLayout.value.length; c++) {
          editorLayout.value[c] = editorLayout.value[c].filter(cardId => cardId !== oldestId);
        }
        cleanEmptyColumns();
      }
    }

    activeCardsIds.value.unshift(id);
    
    // Añadir al layout (en la primera columna)
    if (editorLayout.value.length === 0) {
      editorLayout.value.push([id]);
    } else {
      editorLayout.value[0].unshift(id);
    }
  };

  // Función para mover cartas mediante Drag and Drop en el layout
  const moveCard = (draggedId: string, targetId: string, position: 'top' | 'bottom' | 'left' | 'right') => {
    if (draggedId === targetId) return;

    // Primero extraemos la carta arrastrada de donde esté
    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(id => id !== draggedId);
    }
    cleanEmptyColumns();

    // Buscamos las coordenadas de la carta objetivo
    let targetCol = -1;
    let targetRow = -1;
    for (let c = 0; c < editorLayout.value.length; c++) {
      const r = editorLayout.value[c].indexOf(targetId);
      if (r !== -1) {
        targetCol = c;
        targetRow = r;
        break;
      }
    }

    if (targetCol === -1) {
      // Por si acaso no se encuentra
      editorLayout.value.push([draggedId]);
      return;
    }

    // Insertamos según la posición
    if (position === 'top') {
      editorLayout.value[targetCol].splice(targetRow, 0, draggedId);
    } else if (position === 'bottom') {
      editorLayout.value[targetCol].splice(targetRow + 1, 0, draggedId);
    } else if (position === 'left') {
      editorLayout.value.splice(targetCol, 0, [draggedId]);
    } else if (position === 'right') {
      editorLayout.value.splice(targetCol + 1, 0, [draggedId]);
    }
  };

  // Helper para crear tarjetas vacías de diferentes tipos
  const createEmptyCard = (type: CardType): WorldCard => {
    const id = Date.now().toString();
    const base: BaseCard = {
      id,
      title: 'Nueva ' + type,
      type,
      content: '',
      position: { x: Math.random() * 500, y: Math.random() * 500 } // Posición aleatoria en el grafo
    };

    switch (type) {
      case 'Personaje':
        return { ...base, type: 'Personaje', level: 1, characterClass: '', subclass: '', race: '', alignment: '', age: 0 };
      case 'Objeto Mágico':
        return { ...base, type: 'Objeto Mágico', weight: 0, itemLevel: 1, goldValue: 0 };
      case 'Facción':
        return { ...base, type: 'Facción', leader: '', followers: '', philosophy: '', history: '' };
      default:
        return base;
    }
  };

  return {
    cards,
    activeCardsIds,
    editorLayout,
    graphEdges,
    addCard,
    updateCard,
    deleteCard,
    getCardById,
    openCardInEditor,
    closeCardInEditor,
    createEmptyCard,
    moveCard,
    settings
  };
});

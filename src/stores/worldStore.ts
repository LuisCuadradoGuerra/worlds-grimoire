import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

// Tipos de tarjetas admitidos en el sistema
export type CardType = 
  | 'Personaje' 
  | 'Objeto Mágico' 
  | 'Facción' 
  | 'Ubicación' 
  | 'Infraestructura' 
  | 'Lore' 
  | 'Tarea'
  | 'Evento'
  | 'Ecología';

// Tipos de propiedades clave-valor
export type PropertyType = 'text' | 'number' | 'date' | 'select' | 'reference';
export type ReferenceTargetType = 'Personaje' | 'Evento' | 'Lore' | 'Ubicación' | 'Facción' | 'Ecología' | 'Objeto Mágico' | 'Infraestructura';

export interface CardProperty {
  id: string;
  key: string;
  type: PropertyType;
  value: string | number | string[];
  referenceType?: ReferenceTargetType;
  referenceCardId?: string;
  options?: string[];
}

// Tipos de bloques modulares
export type BlockType = 'text' | 'media' | 'timeline' | 'character_sheet' | 'note';

export interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  caption?: string;
}

export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description: string;
}

export interface CharacterAttack {
  id: string;
  name: string;
  bonus: string;
  damage: string;
  type: string;
}

export interface CharacterSheetData {
  level: number;
  characterClass: string;
  subclass: string;
  species: string;
  background: string;
  alignment: string;
  abilityScores: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  armorClass: number;
  initiative: number;
  speed: number;
  proficiencyBonus: number;
  hpCurrent: number;
  hpMax: number;
  hpTemp: number;
  hitDice: string;
  deathSaves: {
    successes: number;
    failures: number;
  };
  savingThrows: Record<string, { proficient: boolean; bonus?: number }>;
  skills: Record<string, { proficient: boolean; ability: string; bonus?: number }>;
  attacks: CharacterAttack[];
  proficiencies: string;
  notes?: string;
}

export interface CardBlock {
  id: string;
  type: BlockType;
  title: string;
  data: any;
}

export interface BaseCard {
  id: string;
  title: string;
  type: CardType;
  content: string;
  position?: { x: number; y: number };
  image?: string;
  aliases?: string[];
  properties?: CardProperty[];
  blocks?: CardBlock[];
}

export interface CharacterCard extends BaseCard {
  type: 'Personaje';
  level?: number;
  characterClass?: string;
  subclass?: string;
  race?: string;
  alignment?: string;
  age?: number;
}

export interface MagicItemCard extends BaseCard {
  type: 'Objeto Mágico';
  weight?: number;
  itemLevel?: number;
  goldValue?: number;
}

export interface FactionCard extends BaseCard {
  type: 'Facción';
  leader?: string;
  followers?: string;
  philosophy?: string;
  history?: string;
}

export type WorldCard = BaseCard | CharacterCard | MagicItemCard | FactionCard;

export const useWorldStore = defineStore('world', () => {
  // --- ESTADO INICIAL ---
  const cards = ref<WorldCard[]>([
    {
      id: '2',
      title: 'Pirric Pedrada',
      type: 'Personaje',
      content: 'Hijo de la familia real enana. Posee el legendario [[Ojo de Pirric]].',
      position: { x: 200, y: 150 },
      image: '/portraits/pirric.jpg',
      aliases: ['Pirric', 'El Campeón Enano', 'Rompepicos'],
      level: 8,
      characterClass: 'Guerrero',
      subclass: 'Campeón',
      race: 'Enano de las Colinas',
      alignment: 'Caótico Bueno',
      age: 87,
      properties: [
        { id: 'p-status', key: 'Estado', type: 'select', value: 'Vivo', options: ['Vivo', 'Desaparecido', 'Muerto', 'Cautivo'] },
        { id: 'p-class', key: 'Clase', type: 'text', value: 'Guerrero (Campeón)' },
        { id: 'p-role', key: 'Ocupación', type: 'text', value: 'Capitán de la Guardia' },
        { id: 'p-level', key: 'Nivel', type: 'number', value: 8 },
        { id: 'p-faction', key: 'Facción', type: 'reference', referenceType: 'Facción', referenceCardId: '4', value: 'Taberna El Descanso' },
        { id: 'p-relic', key: 'Reliquia', type: 'reference', referenceType: 'Objeto Mágico', referenceCardId: '3', value: 'Ojo de Pirric' }
      ],
      blocks: [
        {
          id: 'blk-text-pirric',
          type: 'text',
          title: 'Biografía y Linaje',
          data: {
            content: 'Hijo legítimo del clan Pedrada en las montañas de Vor. Tras la invasión orca y la caída del bastión septentrional, Pirric fue encomendado a resguardar el [[Ojo de Pirric]]. Actualmente busca reclutar guerreros veteranos cerca de las [[Cascadas del Purgatorio]] para organizar una expedición de rescate hacia las minas profundas.'
          }
        },
        {
          id: 'blk-sheet-pirric',
          type: 'character_sheet',
          title: 'Hoja de Personaje (D&D 5e)',
          data: {
            level: 8,
            characterClass: 'Guerrero',
            subclass: 'Campeón',
            species: 'Enano de las Colinas',
            background: 'Soldado',
            alignment: 'Caótico Bueno',
            abilityScores: {
              strength: 18,
              dexterity: 12,
              constitution: 16,
              intelligence: 10,
              wisdom: 14,
              charisma: 9
            },
            armorClass: 19,
            initiative: 1,
            speed: 25,
            proficiencyBonus: 3,
            hpCurrent: 74,
            hpMax: 74,
            hpTemp: 0,
            hitDice: '8d10',
            deathSaves: {
              successes: 0,
              failures: 0
            },
            savingThrows: {
              strength: { proficient: true, bonus: 7 },
              dexterity: { proficient: false, bonus: 1 },
              constitution: { proficient: true, bonus: 6 },
              intelligence: { proficient: false, bonus: 0 },
              wisdom: { proficient: false, bonus: 2 },
              charisma: { proficient: false, bonus: -1 }
            },
            skills: {
              'Atletismo': { proficient: true, ability: 'strength', bonus: 7 },
              'Intimidación': { proficient: true, ability: 'charisma', bonus: 2 },
              'Supervivencia': { proficient: true, ability: 'wisdom', bonus: 5 },
              'Percepción': { proficient: false, ability: 'wisdom', bonus: 2 },
              'Historia': { proficient: false, ability: 'intelligence', bonus: 0 }
            },
            attacks: [
              { id: 'atk-1', name: 'Martillo de Guerra Vor +1', bonus: '+8', damage: '1d8+5 contundente', type: 'Cuerpo a cuerpo (Versátil 1d10+5)' },
              { id: 'atk-2', name: 'Jabalina Rúnica', bonus: '+7', damage: '1d6+4 perforante', type: 'Distancia (30/120)' }
            ],
            proficiencies: 'Armaduras: Todas las armaduras, escudos. Armas: Simples y marciales. Idiomas: Común, Enano, Orco.',
            notes: 'Crítico Mejorado (19-20). Segundo Aliento (1d10+8 pg). Oleada de Acción (1 uso/descanso corto).'
          }
        },
        {
          id: 'blk-media-pirric',
          type: 'media',
          title: 'Galería e Ilustraciones',
          data: {
            items: [
              { id: 'm-1', type: 'image', url: '/portraits/pirric.jpg', caption: 'Retrato ceremonial de Pirric Pedrada' }
            ]
          }
        }
      ]
    },
    {
      id: '1',
      title: 'Cascadas del Purgatorio',
      type: 'Ubicación',
      content: 'Lugar místico donde el agua fluye hacia arriba. Su nombre viene de los susurros de los ahogados. Cerca se halla la famosa [[Taberna El Descanso]].',
      position: { x: 400, y: 300 },
      aliases: ['Las Aguas Inversas', 'Cañón del Éter'],
      properties: [
        { id: 'cp-terrain', key: 'Terreno', type: 'text', value: 'Cañón Abisal Místico' },
        { id: 'cp-danger', key: 'Peligrosidad', type: 'select', value: 'Alta', options: ['Baja', 'Media', 'Alta', 'Extrema'] },
        { id: 'cp-near', key: 'Puntos Cercanos', type: 'reference', referenceType: 'Infraestructura', referenceCardId: '4', value: 'Taberna El Descanso' }
      ],
      blocks: [
        {
          id: 'b-text-cascadas',
          type: 'text',
          title: 'Descripción del Entorno',
          data: {
            content: 'Las aguas no caen: ascienden hacia una grieta celeste de energía arcana. Aquellos que se adentran sin protección mental escuchan voces de ancestros perdidos. A poca distancia, en la orilla del lago inferior, se encuentra la [[Taberna El Descanso]].'
          }
        },
        {
          id: 'b-timeline-cascadas',
          type: 'timeline',
          title: 'Cronología de Sucesos',
          data: {
            events: [
              { id: 'ev-1', date: 'Año 342 de la Primera Era', title: 'Inversión del Flujo', description: 'Un cataclismo arcano invierte la gravedad en la cuenca del río.' },
              { id: 'ev-2', date: 'Año 410', title: 'Apertura del Paso Antiguo', description: 'Los exploradores enanos del clan Pedrada cartografían las grutas.' },
              { id: 'ev-3', date: 'Año 452', title: 'Llegada de Pirric', description: 'Pirric establece un campamento temporal tras su huida.' }
            ]
          }
        }
      ]
    },
    {
      id: '3',
      title: 'Ojo de Pirric',
      type: 'Objeto Mágico',
      content: 'Gema maldita que concede visión verdadera a cambio de un recuerdo.',
      position: { x: 600, y: 150 },
      weight: 0.5,
      itemLevel: 12,
      goldValue: 15000,
      aliases: ['Gema de la Revelación', 'Ojo Carmesí'],
      properties: [
        { id: 'op-rarity', key: 'Rareza', type: 'select', value: 'Legendario', options: ['Común', 'Poco común', 'Raro', 'Muy raro', 'Legendario', 'Artefacto'] },
        { id: 'op-attunement', key: 'Sintonización', type: 'text', value: 'Requiere sintonización por un lanzador o guerrero de linaje enano' },
        { id: 'op-weight', key: 'Peso', type: 'number', value: 0.5 },
        { id: 'op-bearer', key: 'Portador Actual', type: 'reference', referenceType: 'Personaje', referenceCardId: '2', value: 'Pirric Pedrada' }
      ],
      blocks: [
        {
          id: 'b-text-ojo',
          type: 'text',
          title: 'Poderes y Consecuencias',
          data: {
            content: 'Otorga Visión Verdadera (True Seeing) hasta 36 metros durante 1 hora. Cada vez que se activa, el portador olvida permanentemente un recuerdo dichoso de su infancia.'
          }
        }
      ]
    },
    {
      id: '4',
      title: 'Taberna El Descanso',
      type: 'Infraestructura',
      content: 'El lugar ideal para descansar tras cruzar el [[Puente Viejo]]. Regentada por veteranos neutrales.',
      position: { x: 550, y: 450 },
      aliases: ['El Hogar del Caminante'],
      properties: [
        { id: 'tp-capacity', key: 'Aforo', type: 'number', value: 60 },
        { id: 'tp-safety', key: 'Seguridad', type: 'select', value: 'Zona Neutral', options: ['Peligrosa', 'Vigilada', 'Zona Neutral'] },
        { id: 'tp-connection', key: 'Vía de Acceso', type: 'reference', referenceType: 'Infraestructura', referenceCardId: '5', value: 'Puente Viejo' }
      ],
      blocks: [
        {
          id: 'b-text-taberna',
          type: 'text',
          title: 'Atmósfera y Servicios',
          data: {
            content: 'Construida con vigas de roble petrificado. Sirve la célebre Hidromiel de Brezo. Es el único punto seguro donde bandidos, enanos y elfos conviven bajo tregua estricta.'
          }
        }
      ]
    },
    {
      id: '5',
      title: 'Puente Viejo',
      type: 'Infraestructura',
      content: 'Conecta dos mundos. Siempre hay un peaje custodiado por espíritus arcanos.',
      position: { x: 250, y: 450 },
      aliases: ['Paso de los Tres Ojos'],
      properties: [
        { id: 'pp-status', key: 'Integridad', type: 'select', value: 'Deteriorado pero transitable', options: ['Impecable', 'Deteriorado pero transitable', 'En ruinas'] },
        { id: 'pp-dest', key: 'Conduce a', type: 'reference', referenceType: 'Infraestructura', referenceCardId: '4', value: 'Taberna El Descanso' }
      ],
      blocks: [
        {
          id: 'b-text-puente',
          type: 'text',
          title: 'Leyenda del Peaje',
          data: {
            content: 'Quien cruce debe entregar una moneda de plata pura o responder al acertijo del centinela de piedra.'
          }
        }
      ]
    },
    {
      id: '6',
      title: 'Gar\'Alal Colmillo de Hierro',
      type: 'Personaje',
      content: 'Caudillo orco veterano que comanda las hordas del paso.',
      position: { x: 750, y: 350 },
      image: '/portraits/garalal.jpg',
      aliases: ['Gar\'Alal', 'El Quebrantahuesos', 'Caudillo de Hierro'],
      level: 9,
      characterClass: 'Bárbaro',
      subclass: 'Camino del Berserker',
      race: 'Semiorco',
      alignment: 'Caótico Neutral',
      age: 42,
      properties: [
        { id: 'gp-status', key: 'Estado', type: 'select', value: 'Vivo', options: ['Vivo', 'Desaparecido', 'Muerto', 'Cautivo'] },
        { id: 'gp-class', key: 'Clase', type: 'text', value: 'Bárbaro (Berserker)' },
        { id: 'gp-faction', key: 'Tribu', type: 'text', value: 'Colmillo Sangriento' },
        { id: 'gp-nemesis', key: 'Rival', type: 'reference', referenceType: 'Personaje', referenceCardId: '2', value: 'Pirric Pedrada' }
      ],
      blocks: [
        {
          id: 'b-text-garalal',
          type: 'text',
          title: 'Historia y Motivación',
          data: {
            content: 'Gar\'Alal respeta únicamente la fuerza en combate. Aunque sus hordas arrasaron fortalezas fronterizas, mantiene un código de honor estricto contra el asesinato a traición.'
          }
        }
      ]
    }
  ]);

  const activeCardsIds = ref<string[]>([]);
  const editorLayout = ref<string[][]>([]);

  const settings = ref({
    autoSuggestLinks: true
  });

  // --- GETTERS ---
  const graphEdges = computed(() => {
    const edges: Array<{ id: string; source: string; target: string; animated: boolean; style: any }> = [];
    const linkRegex = /\[\[(.*?)\]\]/g;

    cards.value.forEach(sourceCard => {
      // 1. Enlaces por wikilinks en contenido base o bloques de texto
      let allText = sourceCard.content || '';
      if (sourceCard.blocks) {
        sourceCard.blocks.forEach(b => {
          if (b.type === 'text' && b.data?.content) {
            allText += ' ' + b.data.content;
          }
        });
      }

      linkRegex.lastIndex = 0;
      let match;
      while ((match = linkRegex.exec(allText)) !== null) {
        const targetTitle = match[1];
        const targetCard = cards.value.find(c => 
          c.title.toLowerCase() === targetTitle.toLowerCase() ||
          (c.aliases && c.aliases.some(a => a.toLowerCase() === targetTitle.toLowerCase()))
        );
        
        if (targetCard && targetCard.id !== sourceCard.id) {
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

      // 2. Enlaces por propiedades de referencia explícitas
      if (sourceCard.properties) {
        sourceCard.properties.forEach(prop => {
          if (prop.type === 'reference' && prop.referenceCardId) {
            const targetCard = cards.value.find(c => c.id === prop.referenceCardId);
            if (targetCard && targetCard.id !== sourceCard.id) {
              const edgeId = `e-${sourceCard.id}-${targetCard.id}`;
              if (!edges.some(e => e.id === edgeId)) {
                edges.push({
                  id: edgeId,
                  source: sourceCard.id,
                  target: targetCard.id,
                  animated: true,
                  style: { stroke: 'var(--color-accent-amber, var(--color-primary))' }
                });
              }
            }
          }
        });
      }
    });

    return edges;
  });

  // --- ACCIONES GENERALES ---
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

  // --- ACCIONES DE GESTIÓN DE PROPIEDADES ---
  const addProperty = (cardId: string, property: CardProperty) => {
    const card = getCardById(cardId);
    if (!card) return;
    if (!card.properties) card.properties = [];
    card.properties.push(property);
  };

  const updateProperty = (cardId: string, propertyId: string, updated: Partial<CardProperty>) => {
    const card = getCardById(cardId);
    if (!card || !card.properties) return;
    const index = card.properties.findIndex(p => p.id === propertyId);
    if (index !== -1) {
      card.properties[index] = { ...card.properties[index], ...updated };
    }
  };

  const deleteProperty = (cardId: string, propertyId: string) => {
    const card = getCardById(cardId);
    if (!card || !card.properties) return;
    card.properties = card.properties.filter(p => p.id !== propertyId);
  };

  // --- ACCIONES DE GESTIÓN DE ALIAS ---
  const addAlias = (cardId: string, alias: string) => {
    const card = getCardById(cardId);
    if (!card || !alias.trim()) return;
    if (!card.aliases) card.aliases = [];
    const trimmed = alias.trim();
    if (!card.aliases.includes(trimmed)) {
      card.aliases.push(trimmed);
    }
  };

  const removeAlias = (cardId: string, alias: string) => {
    const card = getCardById(cardId);
    if (!card || !card.aliases) return;
    card.aliases = card.aliases.filter(a => a !== alias);
  };

  // --- ACCIONES DE GESTIÓN DE BLOQUES MODULARES ---
  const addBlock = (cardId: string, block: CardBlock) => {
    const card = getCardById(cardId);
    if (!card) return;
    if (!card.blocks) card.blocks = [];
    card.blocks.push(block);
  };

  const updateBlock = (cardId: string, blockId: string, updatedData: any, title?: string) => {
    const card = getCardById(cardId);
    if (!card || !card.blocks) return;
    const block = card.blocks.find(b => b.id === blockId);
    if (block) {
      if (updatedData !== undefined) block.data = updatedData;
      if (title !== undefined) block.title = title;
    }
  };

  const deleteBlock = (cardId: string, blockId: string) => {
    const card = getCardById(cardId);
    if (!card || !card.blocks) return;
    card.blocks = card.blocks.filter(b => b.id !== blockId);
  };

  const reorderBlocks = (cardId: string, newBlocks: CardBlock[]) => {
    const card = getCardById(cardId);
    if (!card) return;
    card.blocks = [...newBlocks];
  };

  // --- ACCIONES DEL EDITOR Y DISPOSICIÓN ---
  const cleanEmptyColumns = () => {
    editorLayout.value = editorLayout.value.filter(col => col.length > 0);
  };

  const closeCardInEditor = (id: string) => {
    activeCardsIds.value = activeCardsIds.value.filter(activeId => activeId !== id);
    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(cardId => cardId !== id);
    }
    cleanEmptyColumns();
  };

  const openCardInEditor = (id: string) => {
    if (activeCardsIds.value.includes(id)) {
      activeCardsIds.value = activeCardsIds.value.filter(activeId => activeId !== id);
      activeCardsIds.value.unshift(id);
      
      const isInLayout = editorLayout.value.some(col => col.includes(id));
      if (!isInLayout) {
        if (editorLayout.value.length === 0) {
          editorLayout.value.push([id]);
        } else {
          editorLayout.value[0].unshift(id);
        }
      }
      return;
    }

    if (activeCardsIds.value.length >= 4) {
      const oldestId = activeCardsIds.value.pop();
      if (oldestId) {
        for (let c = 0; c < editorLayout.value.length; c++) {
          editorLayout.value[c] = editorLayout.value[c].filter(cardId => cardId !== oldestId);
        }
        cleanEmptyColumns();
      }
    }

    activeCardsIds.value.unshift(id);
    
    if (editorLayout.value.length === 0) {
      editorLayout.value.push([id]);
    } else if (editorLayout.value.length === 1 && editorLayout.value[0].length === 1) {
      editorLayout.value.push([id]);
    } else {
      let targetColIndex = 0;
      let minCount = editorLayout.value[0]?.length || 0;
      for (let c = 1; c < editorLayout.value.length; c++) {
        if (editorLayout.value[c].length < minCount) {
          minCount = editorLayout.value[c].length;
          targetColIndex = c;
        }
      }
      editorLayout.value[targetColIndex].push(id);
    }
  };

  const arrangeLayout = (mode: 'grid' | 'columns' | 'rows') => {
    const allIds = activeCardsIds.value.filter(id => cards.value.some(c => c.id === id));
    if (allIds.length === 0) return;

    if (mode === 'grid') {
      if (allIds.length <= 1) {
        editorLayout.value = [[allIds[0]]];
      } else if (allIds.length === 2) {
        editorLayout.value = [[allIds[0]], [allIds[1]]];
      } else if (allIds.length === 3) {
        editorLayout.value = [[allIds[0], allIds[1]], [allIds[2]]];
      } else {
        editorLayout.value = [
          [allIds[0], allIds[1]],
          [allIds[2], allIds[3]]
        ];
      }
    } else if (mode === 'columns') {
      editorLayout.value = allIds.map(id => [id]);
    } else if (mode === 'rows') {
      editorLayout.value = [allIds];
    }
    cleanEmptyColumns();
  };

  const swapCards = (cardId1: string, cardId2: string) => {
    if (cardId1 === cardId2) return;

    let col1 = -1, row1 = -1;
    let col2 = -1, row2 = -1;

    for (let c = 0; c < editorLayout.value.length; c++) {
      const r1 = editorLayout.value[c].indexOf(cardId1);
      if (r1 !== -1) { col1 = c; row1 = r1; }

      const r2 = editorLayout.value[c].indexOf(cardId2);
      if (r2 !== -1) { col2 = c; row2 = r2; }
    }

    if (col1 !== -1 && col2 !== -1) {
      editorLayout.value[col1][row1] = cardId2;
      editorLayout.value[col2][row2] = cardId1;
    }
  };

  const moveCard = (draggedId: string, targetId: string, position: 'top' | 'bottom' | 'left' | 'right' | 'swap') => {
    if (draggedId === targetId) return;

    if (position === 'swap') {
      swapCards(draggedId, targetId);
      return;
    }

    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(id => id !== draggedId);
    }
    cleanEmptyColumns();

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
      editorLayout.value.push([draggedId]);
      return;
    }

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

  const moveCardToNewColumn = (draggedId: string) => {
    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(id => id !== draggedId);
    }
    cleanEmptyColumns();
    editorLayout.value.push([draggedId]);
  };

  const moveCardToColumnEnd = (draggedId: string, colIndex: number) => {
    for (let c = 0; c < editorLayout.value.length; c++) {
      editorLayout.value[c] = editorLayout.value[c].filter(id => id !== draggedId);
    }
    cleanEmptyColumns();
    if (colIndex >= 0 && colIndex < editorLayout.value.length) {
      editorLayout.value[colIndex].push(draggedId);
    } else {
      editorLayout.value.push([draggedId]);
    }
  };

  const createEmptyCard = (type: CardType): WorldCard => {
    const id = Date.now().toString();
    const base: BaseCard = {
      id,
      title: 'Nueva ' + type,
      type,
      content: '',
      position: { x: Math.random() * 500, y: Math.random() * 500 },
      aliases: [],
      properties: [
        { id: 'p-status', key: 'Estado', type: 'select', value: 'Activo', options: ['Activo', 'Inactivo', 'Archivado'] }
      ],
      blocks: [
        {
          id: `b-txt-${Date.now()}`,
          type: 'text',
          title: 'Descripción General',
          data: { content: '' }
        }
      ]
    };

    switch (type) {
      case 'Personaje':
        return { 
          ...base, 
          type: 'Personaje', 
          level: 1, 
          characterClass: '', 
          subclass: '', 
          race: '', 
          alignment: '', 
          age: 0 
        };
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
    addProperty,
    updateProperty,
    deleteProperty,
    addAlias,
    removeAlias,
    addBlock,
    updateBlock,
    deleteBlock,
    reorderBlocks,
    openCardInEditor,
    closeCardInEditor,
    createEmptyCard,
    moveCard,
    swapCards,
    moveCardToNewColumn,
    moveCardToColumnEnd,
    arrangeLayout,
    settings
  };
});

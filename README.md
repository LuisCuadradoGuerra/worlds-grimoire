# Worlds Grimoire

## Descripción del Proyecto
Worlds Grimoire es una plataforma integral diseñada para la creación, documentación, visualización y gestión de historias, universos de ficción, campañas de rol y sistemas complejos de objetos interconectados. A través de un lienzo interactivo de grafos y un editor modular multitarjeta avanzado, permite relacionar personajes, ubicaciones, objetos mágicos, facciones y cronologías con una estética inmersiva de alta fidelidad.

---

## Arquitectura del Software
El proyecto sigue una arquitectura Single Page Application (SPA) modular y desacoplada, construida con las siguientes tecnologías:

- **Framework Core**: Vue 3 con la Composition API (`<script setup lang="ts">`).
- **Lenguaje**: TypeScript para un tipado estricto de entidades, bloques modulares y propiedades.
- **Gestión de Estado**: Pinia (`useWorldStore`) para la sincronización reactiva de documentos, layout del editor, historial LRU y enlaces dinámicos del grafo.
- **Herramienta de Construcción**: Vite para un entorno de desarrollo instantáneo y empaquetado optimizado para producción.
- **Visualización de Grafos**: `@vue-flow/core` para el cálculo dinámico y renderizado de nodos y aristas a partir de referencias y wikilinks.
- **Iconografía**: `lucide-vue-next` y emojis contextuales.
- **Diseño y Estilos (Design System)**: Arquitectura basada en tokens semánticos CSS en `src/style.css`. No existen colores hardcodeados en los componentes, lo que garantiza coherencia visual y soporte para temas dinámicos (oscuro, pergamino, acentos HSL y transparencias pulidas).

---

## Componentes y Funcionalidades

### 1. Vistas Principales (Views)
- **UserWorldView (`src/views/UserWorldView.vue`)**: Vista de mapa conceptual donde el usuario explora el grafo de conexiones de su universo, navega entre nodos y accede a modales de configuración.
- **EditorView (`src/views/EditorView.vue`)**: Espacio de trabajo multitarjeta capaz de alojar hasta 4 documentos en paralelo con distribución automática (cuadrícula 2x2, columnas independientes o filas apiladas) y reordenación nativa Drag & Drop con soporte de intercambio (*swap*).

### 2. Estructura Modular de la Carta (Card System)
Cada documento o carta del editor está dividido en tres secciones enriquecidas e interconectadas:

#### A. Sección Superior (Hero / Header) — `CardHeaderHero.vue`
- **Identificador de Tipo**: Selector interactivo con menú desplegable (`Personaje`, `Objeto Mágico`, `Ubicación`, `Facción`, `Infraestructura`, `Lore`, `Tarea`, `Evento`, `Ecología`) y botón de previsualización rápida `👁️`.
- **Título Editable**: Edición inline con retroalimentación visual al posar el cursor.
- **Sistema de Alias**: Etiquetas dinámicas de alias para nombres alternativos o títulos honoríficos, con inserción inline (`+ Añadir`) y eliminación rápida con un clic.
- **Retrato Fotográfico**: Contenedor con esquinas redondeadas y marco sutil en la esquina superior derecha que permite adjuntar o modificar la imagen de retrato del elemento.

#### B. Sección de Propiedades — `CardPropertiesSection.vue`
- **Atributos Clave-Valor Tipados**: Soporte para campos de texto, números, fechas y selectores desplegables con opciones personalizables.
- **Chips de Referencia Cruzada**: Muestran relaciones con otras entidades del mundo (`[ 👁️ Nombre × ]`). Al pulsar sobre el chip, el editor navega directamente a la carta enlazada abriéndola en el lienzo.
- **Popover Flotante "+ Agregar propiedad"**: Menú modal flotante que permite definir el nombre de la propiedad y seleccionar su naturaleza entre:
  - *Tipos Básicos*: Texto, Número, Date, Select.
  - *Referencias a Cartas*: Personaje, Evento, Lore, Ubicación, Facción, Ecología, Objeto. Al elegir una categoría, permite seleccionar de inmediato la carta de destino existente.

#### C. Sección de Elementos y Bloques — `CardBlocksSection.vue`
Renderiza una serie de bloques modulares ordenados y extensibles:
- **Bloque de Texto (`TextBlock.vue`)**: Encabezado editable, opciones de bloque y área de texto enriquecido con detección de wikilinks `[[Nombre de Carta]]` y modo de vista previa interactivo.
- **Bloque de Medios (`MediaBlock.vue`)**: Galería visual de imágenes, vídeos o audios adjuntos, con soporte para pies de foto y formulario de inserción.
- **Bloque de Cronograma (`TimelineBlock.vue`)**: Línea de tiempo vertical estilizada con nodos cronológicos, fecha/era, título y descripción del acontecimiento.
- **Hoja de Personaje D&D 5e (`CharacterSheetBlock.vue`)**: Ficha integral con estética de pergamino auténtica para personajes de juegos de rol:
  - *Cabecera D&D*: Clase, Nivel, Subclase, Especie, Trasfondo y Alineamiento.
  - *6 Puntuaciones de Característica*: Fuerza, Destreza, Constitución, Inteligencia, Sabiduría y Carisma, con cálculo y formato automático de modificadores (`+4`, `+0`, `-1`).
  - *Cajas de Combate*: Clase de Armadura (CA), Iniciativa, Velocidad (ft) y Bonificador de Competencia.
  - *Puntos de Golpe*: PG actuales, máximos, temporales y Dados de Golpe con barra de salud animada.
  - *Salvaciones contra la Muerte*: Contadores circulares interactivos para 3 éxitos y 3 fallos con toggle clicable.
  - *Acordeones Desplegables*:
    - Tiradas de Salvación con casillas de competencia y cálculo con bonificador.
    - Habilidades (Acrobacias, Atletismo, Percepción, etc.) con cálculo automático.
    - Ataques y Conjuros con formulario para añadir nuevos ataques (nombre, bono, daño y tipo).
    - Competencias e Idiomas / Rasgos Especiales y Notas.
- **Barra de Herramientas Inferior**:
  - *Comienza con*: Acceso rápido para añadir bloques de `Texto`, `Medios`, `Cronograma`, `Hoja de personaje` y `Nota`.
  - *Plantillas Guiadas*: Botones para generar plantillas preconfiguradas como `Personaje` (Biografía + Ficha D&D + Galería) o `Libre`.

---

## Guía de Uso del Editor

### 1. Gestión de Documentos en el Panel Lateral
- Haz clic en cualquier documento de la barra lateral izquierda para abrirlo en el editor.
- Haz un segundo clic sobre un documento ya abierto para cerrarlo de inmediato.
- Usa el buscador en tiempo real para localizar rápidamente cartas por título o categoría.
- Pulsa `+ Nuevo documento` para instanciar una carta en blanco.

### 2. Distribución y Reorganización (Drag & Drop)
- Utiliza los botones superiores de la barra de herramientas para cambiar el modo de visualización:
  - **Cuadrícula**: Dispone las cartas en una distribución simétrica 2x2.
  - **Columnas**: Cada carta se ubica en su propia columna vertical.
  - **Filas**: Todas las cartas se apilan en una sola columna continua.
- Arrastra una carta desde el tirador superior `:::` hacia otra carta:
  - **Zona Central ("Intercambiar")**: Permuta instantáneamente las posiciones de ambas cartas.
  - **Bordes (Arriba / Abajo / Izquierda / Derecha)**: Desplaza la carta insertándola respecto a la carta objetivo.
  - **Zona Lateral ("Nueva columna")**: Crea una columna adicional a la derecha del lienzo.

### 3. Enlaces Bidireccionales y Grafo
- Escribe `[[Título de Carta]]` en cualquier bloque de texto para crear un wikilink interactivo.
- El sistema de detección del store actualizará de forma reactiva las aristas del grafo global para reflejar la conexión entre ambas entidades.
- Al hacer clic en un enlace de wikilink o en un chip de propiedad de referencia, la aplicación abrirá automáticamente la carta relacionada en el espacio de trabajo.

# Worlds Grimoire

## Descripción del Proyecto
Worlds Grimoire es una aplicación diseñada para crear, visualizar y gestionar historias, mundos y cualquier otro sistema complejo que requiera de objetos interconectados. A través de una interfaz interactiva de grafos, los usuarios pueden ver cómo se relacionan diferentes ubicaciones, personajes, objetos mágicos o infraestructuras.

## Arquitectura
El proyecto sigue una arquitectura moderna de Frontend SPA (Single Page Application) construida con:
- **Framework Core**: Vue 3 utilizando la Composition API (`<script setup>`).
- **Lenguaje**: TypeScript para un tipado estricto y seguro.
- **Herramienta de Construcción (Bundler)**: Vite para un entorno de desarrollo rápido y optimizado.
- **Renderizado de Grafos**: Integración con `@vue-flow/core` para generar y gestionar la interactividad de los nodos (arrastrar, hacer zoom, buscar).
- **Iconografía**: `lucide-vue-next` para íconos consistentes.

## Componentes y Funcionalidades
La aplicación se compone de varios módulos principales:

### Vistas (Views)
- **UserWorldView**: La vista principal del usuario donde puede visualizar el grafo del mundo, acceder a tarjetas recientes y abrir menús de gestión (Temas, Tipos, Medios, Configuración).

### Componentes (Components)
- **WorldGraph**: Componente central que maneja la lógica de renderizado del grafo usando Vue Flow. Soporta filtrado, búsqueda de nodos y controles de zoom/panorámica.
- **CardNode**: Un componente de nodo personalizado de Vue Flow que representa de forma visual cada entidad (por ejemplo, "Cascadas del Purgatorio").
- **GlobalHeader**: Barra de navegación superior.
- **WorldThemeModal**: Modal para permitir al usuario cambiar la paleta de colores de la aplicación.
- **WorldTypesModal**: Permite filtrar qué tipos de tarjetas se visualizan en el grafo en un momento dado.
- **WorldMediaModal & WorldSettingsModal**: Modales adicionales para gestión de imágenes/assets y configuración general.

### Estilos y Sistema de Temas (Theming)
El proyecto no utiliza estilos ni variables "hardcodeadas" en los componentes. En su lugar, emplea un archivo `style.css` global con variables CSS nativas, permitiendo cambiar el tema en caliente (por ejemplo: temas 'oscuro', 'claro', 'morado', 'verde', 'azul' y 'rosa'). Todo el proyecto respeta esta paleta de colores centralizada.

## Tutorial de Uso

### Creación de Hipervínculos Automáticos
El sistema incluye una función inteligente para enlazar cartas entre sí mientras escribes el contenido de las mismas:
- **Autocompletado Mágico**: Simplemente escribe el nombre completo de una carta existente (ej. `Puente Viejo`) y el sistema lo convertirá automáticamente en un enlace `[[Puente Viejo]]`.
- **Sugerencias Inteligentes**: Al escribir las primeras letras de una carta (al menos 3), aparecerá un pequeño menú desplegable debajo del texto con sugerencias de cartas que coincidan. Haz click en la sugerencia o pulsa la tecla `Tab` para autocompletar el enlace.
- Estas opciones se pueden activar o desactivar desde la opción **Gestión -> Configuración** de tu mundo, usando el interruptor *"Detección de entidades"*.

### Grafo Dinámico
Al crear enlaces en el texto con la sintaxis `[[Nombre de la carta]]`, el sistema automáticamente dibujará una línea (conexión) entre esas dos cartas en la vista del **Grafo**. Si borras el enlace del texto, la conexión desaparecerá.

# Wiki Frontend

Este proyecto contiene una SPA construida con Angular que sirve como interfaz para el backend de WikiProject.

## Requisitos previos

- Node.js 18 o superior
- npm 9 o superior

## Instalación

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
2. Configura las variables de entorno si es necesario. Por defecto, la aplicación consume el backend en `http://localhost:3000/api/wiki` (puedes cambiarlo editando los archivos de entorno en `src/environments/`).

## Ejecución en desarrollo

Para iniciar el servidor de desarrollo de Angular ejecuta:

```bash
npm start
```

La aplicación se abrirá en `http://localhost:4200/`. El servidor se recarga automáticamente al detectar cambios.

## Compilación para producción

Para generar una compilación optimizada:

```bash
npm run build
```

Los artefactos generados se ubicarán en el directorio `dist/wiki-frontend/`.

## Pruebas unitarias

Puedes ejecutar las pruebas unitarias (si están configuradas) con:

```bash
npm test
```

## Estructura principal

- `src/app/components/sidebar`: componente que muestra el árbol de apartados y títulos.
- `src/app/components/content-viewer`: componente que visualiza el contenido del artículo seleccionado.
- `src/app/components/breadcrumb`: componente reutilizable para mostrar la ruta de navegación.
- `src/app/services/wiki.service.ts`: servicios para comunicarse con el backend y gestionar estados de carga/errores.

## Notas adicionales

- Asegúrate de que el backend esté disponible antes de iniciar la aplicación para que los listados y los detalles se carguen correctamente.
- Puedes ajustar la URL base de la API editando `environment.ts` y `environment.development.ts`.

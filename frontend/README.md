# Frontend - Sistema de Gestión Documental y Pagos

## Tecnologías
- React 18
- Next.js 14
- TypeScript
- Tailwind CSS
- Axios

## Configuración

### Prerrequisitos
- Node.js 18+
- npm o yarn

### Instalación
```bash
npm install
```

### Ejecutar en desarrollo
```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

### Build para producción
```bash
npm run build
npm start
```

## Estructura del Proyecto

```
src/
├── app/            # App Router (Next.js 14)
│   ├── layout.tsx
│   ├── page.tsx
│   └── login/
├── components/     # Componentes React
├── services/      # Servicios API
├── hooks/         # Custom hooks
├── types/         # TypeScript types
└── utils/         # Utilidades
```

## Variables de Entorno

Crear archivo `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```









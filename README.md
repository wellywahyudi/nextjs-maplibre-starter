# Next.js MapLibre Starter

A production-ready Next.js 16 starter template with MapLibre GL JS and react-map-gl integration. Build modern, interactive map applications with a Google Maps-inspired UI.

[![Next.js](https://img.shields.io/badge/Next.js-16.0.8-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.1-61DAFB?logo=react)](https://react.dev/)
[![MapLibre](https://img.shields.io/badge/MapLibre-5.14.0-396CB2?logo=maplibre)](https://maplibre.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## ✨ Features

### Core Map Features

- **Modern Map Interface** — Google Maps-inspired UI with smooth animations
- **Multiple Tile Providers** — OpenStreetMap, Satellite (Esri), and Dark mode (CARTO)
- **Theme-Aware Basemaps** — Auto-switches map style based on light/dark theme
- **GeoJSON Support** — Render and style geographic features with fly-to animations
- **Country Search** — Debounced search with keyboard navigation (↑↓ Enter Esc)
- **Map Controls** — Zoom, fullscreen, geolocation, and reset view
- **Responsive Design** — Mobile-first approach with adaptive layouts
- **Server Components** — Next.js 16 App Router with optimized client boundaries

### POI (Point of Interest) Management

- **Full CRUD Operations** — Create, read, update, and delete custom places
- **14 Category Types** — Food & Drink, Shopping, Transport, Lodging, Health, Entertainment, Nature, Services, Education, Religion, Business, Tourism, Emergency, Utilities
- **Category Filtering** — Filter places by category with color-coded markers
- **Interactive Location Picker** — Click-to-select with live cursor tracking and crosshair cursor
- **LocalStorage Persistence** — Your places are saved automatically
- **GeoJSON Import/Export** — Share and backup your places
- **Fly-to Animation** — Smooth navigation to any saved place
- **Mobile-Optimized** — Drawer UI on mobile, side panel on desktop
- **Toast Notifications** — Beautiful, colorful feedback for all actions

### Advanced Features

- **Context Menu** — Right-click for quick actions (copy coordinates, add marker, measure, save place)
- **Measurement Tools** — Distance and area measurement with interactive drawing
- **User Markers** — Add custom markers anywhere on the map
- **Real-time Coordinate Display** — Live lat/lng tracking when selecting locations
- **Dark Mode Support** — Seamless theme switching with persistent preferences
- **Error Boundaries** — Graceful error handling with fallback UI

## 🛠 Tech Stack

| Category      | Technology                                |
| ------------- | ----------------------------------------- |
| Framework     | Next.js 16.0.8 (App Router)               |
| UI            | React 19.2.1, Tailwind CSS 4, shadcn/ui   |
| Maps          | MapLibre GL JS 5.14.0, react-map-gl 8.1.0 |
| Icons         | Lucide React                              |
| Theming       | next-themes                               |
| Notifications | Sonner (toast notifications)              |
| Drawers       | Vaul (mobile-optimized)                   |
| Language      | TypeScript 5                              |

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/wellywahyudi/nextjs-maplibre-starter.git
cd nextjs-maplibre-starter

# Install dependencies
pnpm install
# or
npm install

# Start development server
pnpm dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page, then navigate to `/map` for the interactive map.

## 📁 Project Structure

```
├── app/
│   ├── api/countries/     # Country search API
│   ├── map/               # Map page (Server Component)
│   └── page.tsx           # Landing page
├── components/
│   ├── landing/           # Hero, navigation, tech stack
│   ├── map/               # Map components (controls, layers, search)
│   └── ui/                # shadcn/ui components
├── contexts/              # MapContext, ThemeContext
├── hooks/                 # useMapControls, usePOIManager, useMeasurement
├── constants/             # Map config, tile providers, POI categories
├── lib/
│   └── utils/             # Coordinate conversion utilities
└── types/                 # TypeScript definitions
```

## 🗺 Map Components

| Component              | Description                                  |
| ---------------------- | -------------------------------------------- |
| `MapMain`              | Core map container with MapLibre integration |
| `MapControls`          | Zoom, fullscreen, location, reset            |
| `MapTileSwitcher`      | Tile provider switcher with previews         |
| `MapSearchBar`         | Country search with autocomplete             |
| `MapContextMenu`       | Right-click menu for quick actions           |
| `MapPOIPanel`          | POI management with CRUD operations          |
| `MapPOICategoryFilter` | Category filter for POIs                     |
| `MapMeasurementPanel`  | Distance and area measurement tools          |
| `MapDetailsPanel`      | Country information with REST Countries API  |
| `MapErrorBoundary`     | Error handling with fallback UI              |

## 🎨 Customization

### Default Map View

Edit `constants/map-config.ts`:

```typescript
export const DEFAULT_CENTER: [number, number] = [120.074263, -2.911154]; // [lng, lat] - Indonesia
export const DEFAULT_ZOOM = 5;
export const MIN_ZOOM = 3;
export const MAX_ZOOM = 18;
```

### Add Tile Providers

Edit `constants/tile-providers.ts`:

```typescript
export const TILE_PROVIDERS: TileProvider[] = [
  {
    id: "custom",
    name: "Custom Map",
    style: "https://your-tile-server/style.json", // MapLibre style URL
    attribution: "© Your Attribution",
    category: "standard",
  },
  // ...existing providers
];
```

### Add POI Categories

Edit `constants/poi-categories.ts`:

```typescript
export const POI_CATEGORIES: POICategoryConfig[] = [
  {
    id: "custom",
    label: "Custom Category",
    icon: "🎯",
    color: "#FF5733",
  },
  // ...existing categories
];
```

## 📜 Scripts

```bash
pnpm dev      # Start development server
pnpm build    # Build for production
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

## 🔑 Key Features Explained

### MapLibre GL JS Integration

This project uses MapLibre GL JS through react-map-gl for optimal performance:

- **GPU-Accelerated Rendering**: Vector tiles rendered on the GPU for smooth performance
- **Declarative API**: React components for map elements (Source, Layer, Marker)
- **TypeScript Support**: Full type safety with excellent TypeScript definitions
- **Smaller Bundle**: MapLibre is lighter than alternatives like OpenLayers

### POI Management

The POI system includes:

- **LocalStorage Persistence**: POIs are automatically saved to browser storage
- **Category System**: 14 pre-defined categories with custom colors and icons
- **Category Filtering**: Filter POIs by category with visual indicators
- **GeoJSON Support**: Import/export POIs in standard GeoJSON format
- **Interactive Markers**: Click markers to view details, edit, or delete

### Measurement Tools

Measure distances and areas on the map:

- **Distance Measurement**: Click points to measure distances in meters/kilometers
- **Area Measurement**: Click points to create polygons and measure area in m²/ha/km²
- **Interactive Drawing**: Visual feedback with dashed lines and markers
- **Undo Support**: Remove the last point if you make a mistake

### Context Menu

Right-click anywhere on the map to:

- Copy coordinates to clipboard
- Add a marker at that location
- Start a measurement from that point
- Save the location as a POI

## 📊 Production Readiness

This starter is production-ready with:

- ✅ Error boundaries and graceful fallbacks
- ✅ Optimized bundle size with tree-shaking
- ✅ Memory leak prevention with proper cleanup
- ✅ Toast notifications instead of blocking alerts
- ✅ TypeScript strict mode
- ✅ Responsive design (mobile-first)
- ✅ Accessibility features (ARIA labels, keyboard navigation)
- ✅ Dark mode support
- ✅ Coordinate conversion utilities for projection handling
- ✅ Explicit layer management for performance

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License — feel free to use this starter for personal or commercial projects.

## 🙏 Acknowledgments

- [MapLibre GL JS](https://maplibre.org/) - Open-source mapping library
- [react-map-gl](https://visgl.github.io/react-map-gl/) - React wrapper for MapLibre
- [OpenStreetMap](https://www.openstreetmap.org/) - Map data
- [REST Countries API](https://restcountries.com/) - Country data
- [shadcn/ui](https://ui.shadcn.com/) - UI components

## 📚 Resources

- [MapLibre GL JS Documentation](https://maplibre.org/maplibre-gl-js/docs/)
- [react-map-gl Documentation](https://visgl.github.io/react-map-gl/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

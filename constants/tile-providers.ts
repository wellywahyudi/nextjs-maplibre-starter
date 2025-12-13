/**
 * Tile provider configurations
 */

import type { TileProvider } from '@/types/map';

/**
 * Available tile providers (MapLibre styles)
 */
export const TILE_PROVIDERS: TileProvider[] = [
    {
        id: 'osm',
        name: 'OpenStreetMap',
        // Using a free OSM style for MapLibre
        style: 'https://tiles.openfreemap.org/styles/liberty',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        category: 'standard',
    },
    {
        id: 'satellite',
        name: 'Satellite',
        // Using a bright style as placeholder for satellite since free satellite vector styles are rare
        // In a real app, you'd usage a provider key here
        style: 'https://tiles.openfreemap.org/styles/bright',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        category: 'satellite',
    },
    {
        id: 'dark',
        name: 'Dark Mode',
        style: {
            version: 8,
            sources: {
                'osm': {
                    type: 'raster',
                    tiles: ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'],
                    tileSize: 256,
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                    maxzoom: 19
                }
            },
            layers: [
                {
                    id: 'osm',
                    type: 'raster',
                    source: 'osm'
                }
            ]
        },
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        category: 'dark',
    },
];

/**
 * Default tile provider ID
 */
export const DEFAULT_TILE_PROVIDER_ID = 'osm';

/**
 * Get tile provider by ID
 */
export function getTileProviderById(id: string): TileProvider | undefined {
    return TILE_PROVIDERS.find(provider => provider.id === id);
}

/**
 * Get default tile provider
 */
export function getDefaultTileProvider(): TileProvider {
    return TILE_PROVIDERS.find(provider => provider.id === DEFAULT_TILE_PROVIDER_ID) || TILE_PROVIDERS[0];
}

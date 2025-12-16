/**
 * Map-related TypeScript type definitions for MapLibre integration
 *
 * This module defines all types used throughout the map application,
 * including configuration, tile providers, context values, and coordinates.
 */

import type { MapRef } from "react-map-gl/maplibre";

/**
 * Map configuration options
 *
 * Defines the initial state and constraints for the MapLibre map.
 *
 * @property defaultCenter - Initial map center in [lng, lat] format
 * @property defaultZoom - Initial zoom level
 * @property minZoom - Minimum allowed zoom level
 * @property maxZoom - Maximum allowed zoom level
 */
export interface MapConfig {
    defaultCenter: [number, number]; // [lng, lat]
    defaultZoom: number;
    minZoom: number;
    maxZoom: number;
}

/**
 * Tile provider configuration
 *
 * Defines a map style source (e.g., OpenStreetMap, Satellite imagery).
 *
 * @property id - Unique identifier for the provider
 * @property name - Display name for the provider
 * @property style - MapLibre style JSON URL
 * @property attribution - Copyright/attribution text
 * @property category - Provider category for UI grouping
 */
export interface TileProvider {
    id: string;
    name: string;
    style: string | object; // Allow MapLibre style objects
    attribution: string;
    category: 'standard' | 'satellite' | 'dark' | 'custom';
}

/**
 * Map context value type
 *
 * Defines the shape of the MapContext value that is shared across
 * all components that need access to the map instance.
 */
export interface MapContextValue {
    mapRef: MapRef | null;
    setMapRef: (ref: MapRef | null) => void;
    isReady: boolean;
    isInitializing: boolean;
}

/**
 * Coordinate tuple type
 *
 * Represents a geographic coordinate in [longitude, latitude] format.
 * This matches MapLibre's expected format.
 */
export type Coordinate = [number, number]; // [lng, lat]

/**
 * Bounds type
 *
 * Represents a geographic bounding box using cardinal directions.
 */
export interface Bounds {
    north: number;
    south: number;
    east: number;
    west: number;
}

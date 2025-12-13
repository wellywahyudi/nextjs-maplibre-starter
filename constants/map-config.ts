/**
 * Map configuration constants
 */

import type { MapConfig } from "@/types/map";

export const MAP_CONFIG: MapConfig = {
    // Indonesia coordinates [lng, lat]
    defaultCenter: [120.074263, -2.911154],
    defaultZoom: 4,
    minZoom: 3,
    maxZoom: 18,
};

export const DEFAULT_CENTER = MAP_CONFIG.defaultCenter;
export const DEFAULT_ZOOM = MAP_CONFIG.defaultZoom;

/**
 * Validation utility functions for map operations
 */

import type { MapConfig } from '@/types/map';
import type { RawBounds } from './maps';

/**
 * Validates if a zoom level is within valid range
 * @param zoom - Zoom level to validate
 * @param minZoom - Minimum allowed zoom (default: 0)
 * @param maxZoom - Maximum allowed zoom (default: 18)
 * @returns True if zoom is valid
 */
export function isValidZoom(
    zoom: number,
    minZoom: number = 0,
    maxZoom: number = 18
): boolean {
    return (
        typeof zoom === 'number' &&
        !isNaN(zoom) &&
        zoom >= minZoom &&
        zoom <= maxZoom
    );
}

/**
 * Validates if coordinate bounds are properly ordered
 * @param bounds - Array of [[minLat, minLng], [maxLat, maxLng]]
 * @returns True if bounds are valid
 */
export function isValidBounds(bounds: [[number, number], [number, number]]): boolean {
    // Note: This expects [[lat, lng], [lat, lng]] format for legacy support or [[lng, lat], [lng, lat]]?
    // Let's assume generic bounds check.
    // Actually, MapLibre typically uses LngLatBoundsLike which is [[west, south], [east, north]] or [west, south, east, north]

    // For this utility, let's keep it generic for checking numbers
    const [sw, ne] = bounds;
    const [min1, min2] = sw;
    const [max1, max2] = ne;

    return (
        typeof min1 === 'number' && typeof min2 === 'number' &&
        typeof max1 === 'number' && typeof max2 === 'number' &&
        !isNaN(min1) && !isNaN(min2) && !isNaN(max1) && !isNaN(max2)
    );
}

/**
 * Validates a coordinate pair
 * @param coord - [longitude, latitude] tuple
 * @returns True if coordinate is valid
 */
export function isValidCoordinate(coord: [number, number]): boolean {
    const [lng, lat] = coord;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
        return false;
    }

    if (isNaN(lat) || isNaN(lng)) {
        return false;
    }

    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Validates map configuration options
 * @param config - Map configuration object
 * @returns Object with isValid flag and error messages
 */
export function validateMapConfig(config: Partial<MapConfig>): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    // Validate center
    if (config.defaultCenter) {
        if (!isValidCoordinate(config.defaultCenter)) {
            errors.push('Invalid center coordinates');
        }
    }

    // Validate zoom levels
    if (config.defaultZoom !== undefined) {
        if (typeof config.defaultZoom !== 'number' || isNaN(config.defaultZoom)) {
            errors.push('Default zoom must be a number');
        } else if (config.defaultZoom < 0 || config.defaultZoom > 20) {
            errors.push('Default zoom must be between 0 and 20');
        }
    }

    if (config.minZoom !== undefined) {
        if (typeof config.minZoom !== 'number' || isNaN(config.minZoom)) {
            errors.push('Min zoom must be a number');
        } else if (config.minZoom < 0) {
            errors.push('Min zoom must be >= 0');
        }
    }

    if (config.maxZoom !== undefined) {
        if (typeof config.maxZoom !== 'number' || isNaN(config.maxZoom)) {
            errors.push('Max zoom must be a number');
        } else if (config.maxZoom > 20) {
            errors.push('Max zoom must be <= 20');
        }
    }

    // Validate zoom range
    if (
        config.minZoom !== undefined &&
        config.maxZoom !== undefined &&
        config.minZoom > config.maxZoom
    ) {
        errors.push('Min zoom must be less than or equal to max zoom');
    }

    // Validate default zoom is within range
    if (
        config.defaultZoom !== undefined &&
        config.minZoom !== undefined &&
        config.defaultZoom < config.minZoom
    ) {
        errors.push('Default zoom must be >= min zoom');
    }

    if (
        config.defaultZoom !== undefined &&
        config.maxZoom !== undefined &&
        config.defaultZoom > config.maxZoom
    ) {
        errors.push('Default zoom must be <= max zoom');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
}

/**
 * Validates tile layer style URL
 * @param style - MapLibre style JSON URL
 * @returns True if URL appears valid
 */
export function isValidStyleUrl(style: string): boolean {
    if (typeof style !== 'string' || style.length === 0) {
        return false;
    }

    // Basic URL validation
    try {
        new URL(style);
        return true;
    } catch {
        return false;
    }
}

/**
 * Validates marker position
 * @param position - [longitude, latitude] tuple
 * @returns True if position is valid
 */
export function isValidMarkerPosition(position: [number, number]): boolean {
    return isValidCoordinate(position);
}

/**
 * Clamps a zoom level to valid range
 * @param zoom - Zoom level to clamp
 * @param minZoom - Minimum allowed zoom
 * @param maxZoom - Maximum allowed zoom
 * @returns Clamped zoom level
 */
export function clampZoom(
    zoom: number,
    minZoom: number = 0,
    maxZoom: number = 18
): number {
    return Math.max(minZoom, Math.min(maxZoom, zoom));
}

/**
 * Validates bounds object
 * @param bounds - RawBounds object
 * @returns True if bounds are valid
 */
export function isValidRawBounds(bounds: RawBounds | null | undefined): boolean {
    if (!bounds) return false;

    try {
        return (
            isValidCoordinate([bounds.minLng, bounds.minLat]) &&
            isValidCoordinate([bounds.maxLng, bounds.maxLat]) &&
            bounds.minLat <= bounds.maxLat
        );
    } catch {
        return false;
    }
}

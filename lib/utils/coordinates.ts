/**
 * Coordinate utility functions for map operations
 */

/**
 * Validates if a coordinate pair is within valid longitude/latitude bounds
 * 
 * @param coord - [longitude, latitude] tuple
 * @returns True if coordinate is valid
 */
export function isValidCoordinate(coord: [number, number]): boolean {
    const [lng, lat] = coord;

    // Check for valid types
    if (typeof lat !== 'number' || typeof lng !== 'number') {
        return false;
    }

    // Check for NaN or Infinity
    if (!isFinite(lat) || !isFinite(lng)) {
        return false;
    }

    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Formats a coordinate pair to a human-readable string
 * @param coord - [longitude, latitude] tuple
 * @param precision - Number of decimal places (default: 6)
 * @returns Formatted string like "51.505000°N, 0.090000°W"
 */
export function formatCoordinate(
    coord: [number, number],
    precision: number = 6
): string {
    const [lng, lat] = coord;

    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';

    const latAbs = Math.abs(lat).toFixed(precision);
    const lngAbs = Math.abs(lng).toFixed(precision);

    return `${latAbs}°${latDir}, ${lngAbs}°${lngDir}`;
}

/**
 * Parses a formatted coordinate string back to a coordinate tuple
 * @param formatted - String like "51.505000°N, 0.090000°W"
 * @returns [longitude, latitude] tuple or null if invalid
 */
export function parseCoordinate(formatted: string): [number, number] | null {
    const regex = /^([\d.]+)°([NS]),\s*([\d.]+)°([EW])$/;
    const match = formatted.match(regex);

    if (!match) return null;

    const [, latStr, latDir, lngStr, lngDir] = match;

    let lat = parseFloat(latStr);
    let lng = parseFloat(lngStr);

    if (latDir === 'S') lat = -lat;
    if (lngDir === 'W') lng = -lng;

    // Return as [lng, lat]
    if (!isValidCoordinate([lng, lat])) return null;

    return [lng, lat];
}

/**
 * Formats coordinates in decimal degrees format
 * @param coord - [longitude, latitude] tuple
 * @param precision - Number of decimal places (default: 6)
 * @returns String like "51.505000, -0.090000" (lat, lng order for display)
 */
export function formatDecimalDegrees(
    coord: [number, number],
    precision: number = 6
): string {
    const [lng, lat] = coord;
    // Standard display format is Lat, Lng even if internal storage is Lng, Lat
    return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

/**
 * Converts decimal degrees to degrees, minutes, seconds format
 * @param decimal - Decimal degree value
 * @returns Object with degrees, minutes, seconds
 */
export function decimalToDMS(decimal: number): {
    degrees: number;
    minutes: number;
    seconds: number;
} {
    const absolute = Math.abs(decimal);
    const degrees = Math.floor(absolute);
    const minutesDecimal = (absolute - degrees) * 60;
    const minutes = Math.floor(minutesDecimal);
    const seconds = (minutesDecimal - minutes) * 60;

    return { degrees, minutes, seconds };
}

/**
 * Formats a coordinate in DMS (Degrees, Minutes, Seconds) format
 * @param coord - [longitude, latitude] tuple
 * @returns String like "51°30'18"N, 0°5'24"W"
 */
export function formatDMS(coord: [number, number]): string {
    const [lng, lat] = coord;

    const latDMS = decimalToDMS(lat);
    const lngDMS = decimalToDMS(lng);

    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';

    return `${latDMS.degrees}°${latDMS.minutes}'${latDMS.seconds.toFixed(2)}"${latDir}, ${lngDMS.degrees}°${lngDMS.minutes}'${lngDMS.seconds.toFixed(2)}"${lngDir}`;
}

/**
 * Normalizes longitude to [-180, 180] range
 */
export function normalizeLongitude(lng: number): number {
    while (lng > 180) lng -= 360;
    while (lng < -180) lng += 360;
    return lng;
}

/**
 * Clamps latitude to [-90, 90] range
 */
export function clampLatitude(lat: number): number {
    return Math.max(-90, Math.min(90, lat));
}

/**
 * Normalizes a coordinate to valid ranges
 */
export function normalizeCoordinate(coord: [number, number]): [number, number] {
    const [lng, lat] = coord;
    return [normalizeLongitude(lng), clampLatitude(lat)];
}

/**
 * Calculates the distance between two coordinates using Haversine formula
 * @param coord1 - First coordinate [lng, lat]
 * @param coord2 - Second coordinate [lng, lat]
 * @returns Distance in meters
 */
export function calculateDistance(
    coord1: [number, number],
    coord2: [number, number]
): number {
    const [lng1, lat1] = coord1;
    const [lng2, lat2] = coord2;

    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

/**
 * Calculate the approximate area of a polygon in square meters
 * Uses a spherical approximation
 * @param coordinates - Array of [lng, lat] coordinates closing the polygon
 */
export function calculateArea(coordinates: [number, number][]): number {
    const R = 6378137; // Earth's radius in meters
    let area = 0;

    if (coordinates.length < 3) return 0;

    for (let i = 0; i < coordinates.length; i++) {
        const [lng1, lat1] = coordinates[i];
        const [lng2, lat2] = coordinates[(i + 1) % coordinates.length];

        const x1 = (lng1 * Math.PI) / 180;
        const y1 = (lat1 * Math.PI) / 180;
        const x2 = (lng2 * Math.PI) / 180;
        const y2 = (lat2 * Math.PI) / 180;

        area += (x2 - x1) * (2 + Math.sin(y1) + Math.sin(y2));
    }

    return (Math.abs(area) * R * R) / 2;
}

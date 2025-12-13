"use client";

import {
    createContext,
    ReactNode,
    useState,
    useCallback,
    useMemo,
    useContext
} from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { MapContextValue } from "@/types/map";

/**
 * Map context for managing MapLibre map instance via react-map-gl
 */
export const MapContext = createContext<MapContextValue | undefined>(undefined);

interface MapProviderProps {
    children: ReactNode;
}

/**
 * MapProvider component that manages map instance state
 *
 * Features:
 * - Manages MapLibre map ref
 * - Provides setMapRef function for registration
 * - Tracks initialization status with isReady flag
 * - Shares map instance across all child components
 *
 * @example
 * ```tsx
 * <MapProvider>
 *   <MapMain />
 *   <MapControls />
 * </MapProvider>
 * ```
 */
export function MapProvider({ children }: MapProviderProps) {
    const [mapRef, setMapRefState] = useState<MapRef | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);

    // Memoized setMapRef to prevent unnecessary re-renders
    const setMapRef = useCallback((ref: MapRef | null) => {
        setMapRefState(ref);
        if (ref) {
            setIsInitializing(false);
        }
    }, []);

    // Map is ready when ref is not null
    const isReady = mapRef !== null;

    // Memoize context value
    const value: MapContextValue = useMemo(
        () => ({
            mapRef,
            setMapRef,
            isReady,
            isInitializing,
        }),
        [mapRef, setMapRef, isReady, isInitializing]
    );

    return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

/**
 * Hook to use the map context
 */
export function useMapContext() {
    const context = useContext(MapContext);
    if (context === undefined) {
        throw new Error("useMapContext must be used within a MapProvider");
    }
    return context;
}

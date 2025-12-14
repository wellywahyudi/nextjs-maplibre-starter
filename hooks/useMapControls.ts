"use client";

import { useMapContext } from "@/contexts/MapContext";
import { useCallback } from "react";
import { DEFAULT_ZOOM, DEFAULT_CENTER } from "@/constants/map-config";

/**
 * Hook for controlling map zoom, view, and fullscreen
 * 
 * Provides methods to:
 * - Zoom in/out
 * - Reset view to default
 * - Toggle fullscreen
 * - Fly to specific coordinates
 */
export function useMapControls() {
    const { mapRef } = useMapContext();
    const map = mapRef?.getMap();

    const zoomIn = useCallback(() => {
        if (map) {
            map.zoomIn();
        }
    }, [map]);

    const zoomOut = useCallback(() => {
        if (map) {
            map.zoomOut();
        }
    }, [map]);

    const resetView = useCallback(() => {
        if (map) {
            map.flyTo({
                center: DEFAULT_CENTER,
                zoom: DEFAULT_ZOOM,
                essential: true,
            });
        }
    }, [map]);

    const toggleFullscreen = useCallback(() => {
        // Check if browser supports fullscreen
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }, []);

    const flyTo = useCallback(
        (center: [number, number], zoom?: number) => {
            if (map) {
                map.flyTo({
                    center,
                    zoom: zoom ?? map.getZoom(),
                    essential: true,
                });
            }
        },
        [map]
    );

    return {
        zoomIn,
        zoomOut,
        resetView,
        toggleFullscreen,
        flyTo,
        map,
    };
}

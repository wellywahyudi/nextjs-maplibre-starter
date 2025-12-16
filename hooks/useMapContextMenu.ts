"use client";

import { useState, useCallback, useEffect } from "react";
import { useMapContext } from "@/contexts/MapContext";

export interface ContextMenuPosition {
    x: number;
    y: number;
    latlng: {
        lat: number;
        lng: number;
    };
}

export interface UseMapContextMenuReturn {
    isOpen: boolean;
    position: ContextMenuPosition | null;
    close: () => void;
}

/**
 * Hook for managing map context menu (right-click menu)
 * 
 * Features:
 * - Proper event handler cleanup
 * - Prevents default browser context menu on map
 * - Tracks click position in both screen and map coordinates
 */
export function useMapContextMenu(): UseMapContextMenuReturn {
    const { mapRef } = useMapContext();
    const map = mapRef?.getMap();
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<ContextMenuPosition | null>(null);

    const close = useCallback(() => {
        setIsOpen(false);
        setPosition(null);
    }, []);

    // Handle escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                close();
            }
        };

        if (isOpen) {
            document.addEventListener("keydown", handleKeyDown);
            return () => document.removeEventListener("keydown", handleKeyDown);
        }
    }, [isOpen, close]);

    // Setup context menu event handlers
    useEffect(() => {
        if (!map) return;

        const handleContextMenu = (e: maplibregl.MapMouseEvent) => {
            // e is MapMouseEvent
            e.preventDefault(); // Prevent default browser context menu

            const { x, y } = e.point; // Pixel coordinates relative to map container
            const { lat, lng } = e.lngLat; // Geographical coordinates

            setPosition({
                x,
                y,
                latlng: { lat, lng },
            });
            setIsOpen(true);
        };

        const handleClick = () => {
            if (isOpen) {
                close();
            }
        };

        const handleMoveStart = () => {
            if (isOpen) {
                close();
            }
        };

        map.on("contextmenu", handleContextMenu);
        map.on("click", handleClick);
        map.on("movestart", handleMoveStart);

        return () => {
            map.off("contextmenu", handleContextMenu);
            map.off("click", handleClick);
            map.off("movestart", handleMoveStart);
        };
    }, [map, isOpen, close]);

    return {
        isOpen,
        position,
        close,
    };
}

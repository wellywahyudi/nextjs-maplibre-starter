"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useMapContext } from "@/contexts/MapContext";
import { Marker, Popup } from "maplibre-gl";

export interface MapMarker {
    id: string;
    lat: number;
    lng: number;
    label?: string;
}

/**
 * Hook for managing user-added markers on the map
 * 
 * Features:
 * - Add/remove markers programmatically using MapLibre Markers
 * - Proper cleanup on unmount
 * - Unique ID generation for each marker
 */
export function useMapMarkers() {
    const { mapRef } = useMapContext();
    const map = mapRef?.getMap();
    const [markers, setMarkers] = useState<MapMarker[]>([]);

    // Store MapLibre Marker instances
    const markerInstancesRef = useRef<Map<string, Marker>>(new Map());

    // Generate unique marker ID
    const generateId = useCallback(() => {
        return `marker-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }, []);

    // Add a marker at the specified location
    const addMarker = useCallback(async (lat: number, lng: number, label?: string) => {
        if (!map) return null;

        const id = generateId();

        // Create marker DOM element
        const el = document.createElement("div");
        el.innerHTML = `
      <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-45 12 12)">
          <circle cx="12" cy="12" r="10" fill="#ef4444" stroke="white" stroke-width="3"/>
        </g>
        <circle cx="12" cy="12" r="4" fill="white"/>
      </svg>
    `;
        el.className = "marker";
        el.style.cursor = "pointer";

        const marker = new Marker({ element: el })
            .setLngLat([lng, lat])
            .addTo(map);

        if (label) {
            const popup = new Popup({ offset: 25 }).setText(label);
            marker.setPopup(popup);
        }

        markerInstancesRef.current.set(id, marker);

        // Update state
        const newMarker: MapMarker = { id, lat, lng, label };
        setMarkers(prev => [...prev, newMarker]);

        return id;
    }, [map, generateId]);

    // Remove a marker by ID
    const removeMarker = useCallback((id: string) => {
        const marker = markerInstancesRef.current.get(id);
        if (marker) {
            marker.remove();
            markerInstancesRef.current.delete(id);
        }
        setMarkers(prev => prev.filter(m => m.id !== id));
    }, []);

    // Remove all markers
    const clearMarkers = useCallback(() => {
        markerInstancesRef.current.forEach(marker => marker.remove());
        markerInstancesRef.current.clear();
        setMarkers([]);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        const markersMap = markerInstancesRef.current;
        return () => {
            markersMap.forEach(marker => marker.remove());
            markersMap.clear();
        };
    }, []);

    return {
        markers,
        addMarker,
        removeMarker,
        clearMarkers,
    };
}

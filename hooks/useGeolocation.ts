"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useMapContext } from "@/contexts/MapContext";
import { Marker, LngLat } from "maplibre-gl";

/**
 * Custom hook for geolocation functionality with MapLibre
 * 
 * Provides a reusable way to locate user's position on the map
 * and add a marker at their location.
 */
export function useGeolocation() {
    const { mapRef } = useMapContext();
    const map = mapRef?.getMap();
    const [isLocating, setIsLocating] = useState(false);
    const userMarkerRef = useRef<Marker | null>(null);
    const accuracyMarkerRef = useRef<Marker | null>(null);

    // Clear existing markers
    const clearLocationMarkers = useCallback(() => {
        if (userMarkerRef.current) {
            userMarkerRef.current.remove();
            userMarkerRef.current = null;
        }
        if (accuracyMarkerRef.current) {
            accuracyMarkerRef.current.remove();
            accuracyMarkerRef.current = null;
        }
    }, []);

    const locateUser = useCallback(() => {
        if (!map) {
            console.warn("Map instance not available");
            return;
        }

        clearLocationMarkers();
        setIsLocating(true);

        if (!navigator.geolocation) {
            setIsLocating(false);
            toast.error("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setIsLocating(false);
                const { latitude, longitude, accuracy } = position.coords;
                const coords: [number, number] = [longitude, latitude];

                // Create a DOM element for the marker
                const el = document.createElement("div");
                el.className = "w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg";

                // Add user marker
                userMarkerRef.current = new Marker({ element: el })
                    .setLngLat(coords)
                    .addTo(map);

                // Fly to location
                map.flyTo({
                    center: coords,
                    zoom: 14,
                    essential: true,
                });

                toast.success("Location found");
            },
            (error) => {
                setIsLocating(false);
                console.error("Location error:", error.message);
                toast.error("Unable to find your location. Please check permissions.");
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    }, [map, clearLocationMarkers]);

    useEffect(() => {
        return () => {
            clearLocationMarkers();
        };
    }, [clearLocationMarkers]);

    return {
        locateUser,
        isLocating,
        isAvailable: !!map,
        clearLocationMarkers,
    };
}

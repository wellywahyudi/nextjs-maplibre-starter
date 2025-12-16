"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useMapContext } from "@/contexts/MapContext";
import type { POI, POIGeoJSON, POICategory, POIGeoJSONFeature } from "@/types/poi";
import { getCategoryConfig } from "@/constants/poi-categories";
import maplibregl from "maplibre-gl";

const STORAGE_KEY = "nextjs-maplibre-pois";

/**
 * Hook for managing POIs (Points of Interest)
 * 
 * Features:
 * - CRUD operations for POIs
 * - LocalStorage persistence
 * - GeoJSON import/export
 * - Map rendering using react-map-gl Source/Layer components
 * - Interactive popups with theme support
 * - Proper cleanup on unmount
 * 
 * @returns Object with POI management functions and state
 */
export function usePOIManager(filterCategory?: POICategory | null) {
  const { mapRef } = useMapContext();
  const map = mapRef?.getMap();
  const [pois, setPOIs] = useState<POI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Refs for cleanup
  const popupRef = useRef<maplibregl.Popup | null>(null);

  /**
   * Load POIs from localStorage
   */
  const loadPOIs = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as POI[];
        setPOIs(parsed);
      }
    } catch (error) {
      console.error("Failed to load POIs from localStorage:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Save POIs to localStorage
   */
  const savePOIs = useCallback((poisToSave: POI[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(poisToSave));
    } catch (error) {
      console.error("Failed to save POIs to localStorage:", error);
    }
  }, []);

  /**
   * Generate unique POI ID
   */
  const generateId = useCallback(() => {
    return `poi-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }, []);

  /**
   * Create popup content with theme support
   */
  const createPopupContent = useCallback((poi: POI): string => {
    const isDark = document.documentElement.classList.contains("dark");
    
    return `
      <div style="min-width: 150px; font-family: system-ui, -apple-system, sans-serif;">
        <div style="
          font-weight: 600; 
          margin-bottom: 6px; 
          color: ${isDark ? "#f3f4f6" : "#1f2937"}; 
          font-size: 14px;
          line-height: 1.3;
        ">${poi.title}</div>
        ${poi.description ? `
          <div style="
            font-size: 13px; 
            color: ${isDark ? "#d1d5db" : "#6b7280"}; 
            margin-bottom: 6px; 
            line-height: 1.4;
          ">${poi.description}</div>
        ` : ""}
        <div style="
          font-size: 11px; 
          color: ${isDark ? "#9ca3af" : "#9ca3af"}; 
          font-family: ui-monospace, monospace;
        ">${poi.lat.toFixed(6)}, ${poi.lng.toFixed(6)}</div>
      </div>
    `;
  }, []);

  /**
   * Get GeoJSON data for react-map-gl Source component
   * This is the recommended way to handle data with react-map-gl
   */
  const getGeoJSONData = useCallback((): GeoJSON.FeatureCollection => {
    // Filter POIs based on category filter
    const filteredPOIs = filterCategory 
      ? pois.filter(poi => poi.category === filterCategory)
      : pois;

    return {
      type: "FeatureCollection",
      features: filteredPOIs.map(poi => {
        const config = getCategoryConfig(poi.category);
        return {
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [poi.lng, poi.lat]
          },
          properties: {
            id: poi.id,
            title: poi.title,
            description: poi.description,
            category: poi.category,
            color: config.color,
            lat: poi.lat,
            lng: poi.lng,
            createdAt: poi.createdAt,
            updatedAt: poi.updatedAt,
          }
        };
      })
    };
  }, [pois, filterCategory]);

  /**
   * Handle map click events for POI interaction
   * This should be called from the MapMain component
   */
  const handleMapClick = useCallback((event: maplibregl.MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }) => {
    if (!map || !event.features || event.features.length === 0) return;

    const feature = event.features[0];
    if (!feature.properties || !feature.properties.id) return;

    const poi = pois.find(p => p.id === feature.properties.id);
    if (!poi) return;

    // Close existing popup
    if (popupRef.current) {
      popupRef.current.remove();
    }

    // Create new popup with theme-aware styling
    const isDark = document.documentElement.classList.contains("dark");
    
    popupRef.current = new maplibregl.Popup({
      offset: [0, -10],
      closeButton: true,
      closeOnClick: true,
      className: isDark ? "maplibre-popup-dark" : "maplibre-popup-light"
    })
      .setLngLat([poi.lng, poi.lat])
      .setHTML(createPopupContent(poi))
      .addTo(map);
  }, [map, pois, createPopupContent]);

  /**
   * Add new POI
   */
  const addPOI = useCallback((
    title: string,
    lat: number,
    lng: number,
    category: POICategory,
    description?: string
  ): POI => {
    const now = Date.now();
    const newPOI: POI = {
      id: generateId(),
      title,
      description,
      lat,
      lng,
      category,
      coordinate: [lng, lat],
      createdAt: now,
      updatedAt: now,
    };

    setPOIs((prev) => {
      const updated = [...prev, newPOI];
      savePOIs(updated);
      return updated;
    });

    return newPOI;
  }, [generateId, savePOIs]);

  /**
   * Update existing POI
   */
  const updatePOI = useCallback((
    id: string,
    updates: Partial<Omit<POI, "id" | "createdAt">>
  ) => {
    setPOIs((prev) => {
      const updated = prev.map((poi) =>
        poi.id === id
          ? { 
              ...poi, 
              ...updates, 
              coordinate: updates.lat && updates.lng ? [updates.lng, updates.lat] as [number, number] : poi.coordinate,
              updatedAt: Date.now() 
            }
          : poi
      );
      savePOIs(updated);
      return updated;
    });
  }, [savePOIs]);

  /**
   * Delete POI
   */
  const deletePOI = useCallback((id: string) => {
    setPOIs((prev) => {
      const updated = prev.filter((poi) => poi.id !== id);
      savePOIs(updated);
      return updated;
    });
  }, [savePOIs]);

  /**
   * Clear all POIs
   */
  const clearAllPOIs = useCallback(() => {
    setPOIs([]);
    savePOIs([]);
  }, [savePOIs]);

  /**
   * Get POIs by category
   */
  const getPOIsByCategory = useCallback((category: POICategory): POI[] => {
    return pois.filter((poi) => poi.category === category);
  }, [pois]);

  /**
   * Export POIs as GeoJSON
   */
  const exportGeoJSON = useCallback((): POIGeoJSON => {
    return {
      type: "FeatureCollection",
      features: pois.map((poi) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [poi.lng, poi.lat],
        },
        properties: {
          id: poi.id,
          title: poi.title,
          description: poi.description,
          category: poi.category,
          createdAt: poi.createdAt,
          updatedAt: poi.updatedAt,
        },
      })),
    };
  }, [pois]);

  /**
   * Import POIs from GeoJSON
   */
  const importGeoJSON = useCallback((geojson: POIGeoJSON) => {
    try {
      const importedPOIs: POI[] = geojson.features.map((feature: POIGeoJSONFeature) => ({
        id: feature.properties.id || generateId(),
        title: feature.properties.title || feature.properties.name || "Untitled",
        description: feature.properties.description,
        lat: feature.geometry.coordinates[1],
        lng: feature.geometry.coordinates[0],
        category: feature.properties.category || "other",
        coordinate: [feature.geometry.coordinates[0], feature.geometry.coordinates[1]] as [number, number],
        createdAt: feature.properties.createdAt || Date.now(),
        updatedAt: feature.properties.updatedAt || Date.now(),
      }));

      setPOIs((prev) => {
        const updated = [...prev, ...importedPOIs];
        savePOIs(updated);
        return updated;
      });

      return importedPOIs.length;
    } catch (error) {
      console.error("Failed to import GeoJSON:", error);
      throw new Error("Invalid GeoJSON format");
    }
  }, [generateId, savePOIs]);

  /**
   * Fly to POI location
   */
  const flyToPOI = useCallback((poi: POI) => {
    if (!map) return;
    
    map.flyTo({
      center: [poi.lng, poi.lat],
      zoom: 16,
      essential: true,
      duration: 1500
    });

    // Show popup after animation
    setTimeout(() => {
      // Close existing popup
      if (popupRef.current) {
        popupRef.current.remove();
      }

      // Create new popup
      const isDark = document.documentElement.classList.contains("dark");
      
      popupRef.current = new maplibregl.Popup({
        offset: [0, -10],
        closeButton: true,
        closeOnClick: true,
        className: isDark ? "maplibre-popup-dark" : "maplibre-popup-light"
      })
        .setLngLat([poi.lng, poi.lat])
        .setHTML(createPopupContent(poi))
        .addTo(map);
    }, 1500);
  }, [map, createPopupContent]);

  // Load POIs on mount
  useEffect(() => {
    loadPOIs();
  }, [loadPOIs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clean up popup
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
    };
  }, []);

  // Add global styles for popups
  useEffect(() => {
    if (typeof window !== "undefined") {
      const styleId = "maplibre-poi-popup-styles";
      
      if (!document.getElementById(styleId)) {
        const style = document.createElement("style");
        style.id = styleId;
        style.textContent = `
          .maplibre-popup-light .maplibre-popup-content {
            background-color: white;
            border: 1px solid #e5e7eb;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-radius: 12px;
            padding: 16px;
            font-family: system-ui, -apple-system, sans-serif;
          }
          
          .maplibre-popup-dark .maplibre-popup-content {
            background-color: rgb(31, 41, 55);
            border: 1px solid rgb(55, 65, 81);
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border-radius: 12px;
            padding: 16px;
            color: rgb(243, 244, 246);
            font-family: system-ui, -apple-system, sans-serif;
          }
          
          .maplibre-popup-light .maplibre-popup-tip {
            border-top-color: white;
          }
          
          .maplibre-popup-dark .maplibre-popup-tip {
            border-top-color: rgb(31, 41, 55);
          }
          
          .maplibre-popup-close-button {
            color: #9ca3af;
            font-size: 20px;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
          }
          
          .maplibre-popup-close-button:hover {
            color: #6b7280;
          }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  return {
    pois,
    isLoading,
    addPOI,
    updatePOI,
    deletePOI,
    clearAllPOIs,
    getPOIsByCategory,
    exportGeoJSON,
    importGeoJSON,
    flyToPOI,
    poiCount: pois.length,
    geoJsonData: getGeoJSONData(),
    handleMapClick,
  };
}
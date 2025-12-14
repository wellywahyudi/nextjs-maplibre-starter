"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useMapContext } from "@/contexts/MapContext";
import { calculateDistance, calculateArea } from "@/lib/utils/coordinates";
import maplibregl from "maplibre-gl";

export type MeasurementMode = "distance" | "area" | null;

interface MeasurementPoint {
    coordinate: [number, number]; // [lng, lat]
}

/**
 * Hook for map measurement functionality using MapLibre GL JS
 * Supports distance and area measurements
 */
export function useMeasurement() {
    const { mapRef } = useMapContext(); // Fixed: destructure mapRef
    const map = mapRef?.getMap(); // Get map instance from ref
    const [mode, setMode] = useState<MeasurementMode>(null);
    const [points, setPoints] = useState<MeasurementPoint[]>([]);
    const [distance, setDistance] = useState<number>(0);
    const [area, setArea] = useState<number>(0);

    // Constants for source/layer IDs
    const sourceId = "measurement-source";
    const pointLayerId = "measurement-points";
    const lineLayerId = "measurement-lines";
    const fillLayerId = "measurement-fill";

    // Calculate total distance
    const calculateTotalDistance = useCallback((pts: MeasurementPoint[]): number => {
        let total = 0;
        for (let i = 0; i < pts.length - 1; i++) {
            total += calculateDistance(pts[i].coordinate, pts[i + 1].coordinate);
        }
        return total;
    }, []);

    // Calculate polygon area
    const calculatePolygonArea = useCallback((pts: MeasurementPoint[]): number => {
        if (pts.length < 3) return 0;
        return calculateArea(pts.map(p => p.coordinate));
    }, []);

    // Update map source data
    const updateMapData = useCallback((pts: MeasurementPoint[], currentMode: MeasurementMode) => {
        if (!map) return;

        const source = map.getSource(sourceId) as maplibregl.GeoJSONSource;
        if (!source) return;

        const coordinates = pts.map(p => p.coordinate);
        const features: GeoJSON.Feature[] = [];

        // Add points
        pts.forEach(p => {
            features.push({
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: p.coordinate
                },
                properties: {}
            });
        });

        // Add lines/polygon
        if (coordinates.length > 1) {
            if (currentMode === "distance") {
                features.push({
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: coordinates
                    },
                    properties: {}
                });
            } else if (currentMode === "area" && coordinates.length > 2) {
                // Closed polygon for area
                features.push({
                    type: "Feature",
                    geometry: {
                        type: "Polygon",
                        coordinates: [[...coordinates, coordinates[0]]]
                    },
                    properties: {}
                });
                // Also add line for the perimeter
                features.push({
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: [...coordinates, coordinates[0]]
                    },
                    properties: {}
                });
            } else if (currentMode === "area") {
                // Just lines if not enough points for polygon
                features.push({
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: coordinates
                    },
                    properties: {}
                });
            }
        }

        source.setData({
            type: "FeatureCollection",
            features: features
        });

    }, [map]);

    // Clean up
    const clearMeasurement = useCallback(() => {
        if (!map) return;

        setPoints([]);
        setDistance(0);
        setArea(0);
        setMode(null);

        const source = map.getSource(sourceId) as maplibregl.GeoJSONSource;
        if (source) {
            source.setData({ type: "FeatureCollection", features: [] });
        }

        map.getCanvas().style.cursor = "";
    }, [map]);

    const startMeasurement = useCallback((newMode: MeasurementMode) => {
        if (!map) return;
        clearMeasurement();
        setMode(newMode);

        // Ensure layers exist
        if (!map.getSource(sourceId)) {
            map.addSource(sourceId, {
                type: "geojson",
                data: { type: "FeatureCollection", features: [] }
            });

            map.addLayer({
                id: fillLayerId,
                type: "fill",
                source: sourceId,
                paint: {
                    "fill-color": "#3b82f6",
                    "fill-opacity": 0.2
                },
                filter: ["==", "$type", "Polygon"]
            });

            map.addLayer({
                id: lineLayerId,
                type: "line",
                source: sourceId,
                paint: {
                    "line-color": "#3b82f6",
                    "line-width": 3,
                    "line-dasharray": [2, 1]
                },
                filter: ["==", "$type", "LineString"]
            });

            map.addLayer({
                id: pointLayerId,
                type: "circle",
                source: sourceId,
                paint: {
                    "circle-radius": 5,
                    "circle-color": "#3b82f6",
                    "circle-stroke-width": 2,
                    "circle-stroke-color": "#ffffff"
                },
                filter: ["==", "$type", "Point"]
            });
        }

        map.getCanvas().style.cursor = "crosshair";
    }, [map, clearMeasurement]);

    const undoLastPoint = useCallback(() => {
        setPoints(prev => {
            const updated = prev.slice(0, -1);

            if (mode === "distance") {
                setDistance(calculateTotalDistance(updated));
            } else if (mode === "area") {
                setArea(calculatePolygonArea(updated));
            }

            updateMapData(updated, mode);
            return updated;
        });
    }, [mode, calculateTotalDistance, calculatePolygonArea, updateMapData]);

    const finishMeasurement = useCallback(() => {
        setMode(null);
        if (map) map.getCanvas().style.cursor = "";
    }, [map]);

    // Handle Map Clicks
    useEffect(() => {
        if (!map || !mode) return;

        const handleClick = (e: maplibregl.MapMouseEvent) => {
            const coordinate: [number, number] = [e.lngLat.lng, e.lngLat.lat];

            setPoints(prev => {
                const updated = [...prev, { coordinate }];

                if (mode === "distance") {
                    setDistance(calculateTotalDistance(updated));
                } else if (mode === "area") {
                    setArea(calculatePolygonArea(updated));
                }

                updateMapData(updated, mode);
                return updated;
            });
        };

        map.on("click", handleClick);

        return () => {
            map.off("click", handleClick);
        };
    }, [map, mode, calculateTotalDistance, calculatePolygonArea, updateMapData]);

    // Clean up layers on unmount
    useEffect(() => {
        return () => {
            if (map && map.getSource(sourceId)) {
                if (map.getLayer(pointLayerId)) map.removeLayer(pointLayerId);
                if (map.getLayer(lineLayerId)) map.removeLayer(lineLayerId);
                if (map.getLayer(fillLayerId)) map.removeLayer(fillLayerId);
                map.removeSource(sourceId);
            }
        };
    }, [map]);

    return {
        mode,
        points,
        distance,
        area,
        startMeasurement,
        clearMeasurement,
        undoLastPoint,
        finishMeasurement,
        isActive: mode !== null,
        pointCount: points.length,
    };
}

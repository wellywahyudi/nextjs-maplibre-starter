"use client";

import { useCallback, useRef, useState, useMemo } from "react";
import Map, { MapRef, Source, Layer } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { useMapTileProvider } from "@/hooks/useMapTileProvider";
import { useMapContext } from "@/contexts/MapContext";
import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/constants/map-config";
import { MapLoadingSpinner } from "./MapLoadingSpinner";
import { MapControls } from "./MapControls";
import { MapTileSwitcher } from "./MapTileSwitcher";
import { MapSearchBar } from "./MapSearchBar";
import { MapTopBar } from "./MapTopBar";
import { MapDetailsPanel } from "./MapDetailsPanel";
import { MapPOIPanel } from "./MapPOIPanel";
import { MapMeasurementPanel } from "./MapMeasurementPanel";
import { usePOIManager } from "@/hooks/usePOIManager";
import { useMeasurement } from "@/hooks/useMeasurement";
import { useMapContextMenu } from "@/hooks/useMapContextMenu";
import { MapContextMenu } from "./MapContextMenu";
import { useMapMarkers } from "@/hooks/useMapMarkers";
import { type POICategory } from "@/types/poi";
import maplibregl from "maplibre-gl";
import { toast } from "sonner";

// Styles for the selected country layers
const selectedCountryFillStyle = {
  id: "selected-country-fill",
  type: "fill" as const,
  paint: {
    "fill-color": "#3b82f6", // blue-500
    "fill-opacity": 0.2,
  },
};

const selectedCountryLineStyle = {
  id: "selected-country-line",
  type: "line" as const,
  paint: {
    "line-color": "#2563eb", // blue-600
    "line-width": 2,
  },
};

/**
 * MapMain - Main map component with tile provider management
 */
export function MapMain() {
  const { tileProvider, currentProviderId, setProviderId } =
    useMapTileProvider();
  const { setMapRef } = useMapContext();
  const mapRef = useRef<MapRef>(null);

  // State for features
  const [selectedCountry, setSelectedCountry] =
    useState<GeoJSON.Feature | null>(null);
  const [isPOIPanelOpen, setIsPOIPanelOpen] = useState(false);
  const [isMeasurementPanelOpen, setIsMeasurementPanelOpen] = useState(false);
  const [poiLocation, setPoiLocation] = useState<
    { lat: number; lng: number } | undefined
  >(undefined);
  const [cursorPosition, setCursorPosition] = useState<
    { lat: number; lng: number } | undefined
  >(undefined);
  const [isSelectingLocation, setIsSelectingLocation] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<POICategory | null>(
    null
  );
  const [poiPanelMode, setPOIPanelMode] = useState<"list" | "add">("list");

  // Hooks
  const poiManager = usePOIManager(categoryFilter);
  const contextMenu = useMapContextMenu();
  const markers = useMapMarkers();

  // Memoized layer styles for performance
  const poiLayerStyle = useMemo(
    () => ({
      id: "poi-layer",
      type: "circle" as const,
      paint: {
        "circle-radius": 8,
        "circle-color": ["get", "color"],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        "circle-opacity": 0.9,
      },
    }),
    []
  );

  const onMapLoad = useCallback(() => {
    setMapRef(mapRef.current);
  }, [setMapRef]);

  // Handle country selection from search
  const handleCountrySelect = useCallback(async (countryId: string) => {
    try {
      const response = await fetch(`/api/countries/${countryId}`);
      const data = await response.json();
      setSelectedCountry(data);

      // Fit bounds to country
      if (mapRef.current) {
        const map = mapRef.current.getMap();
        const coords: any[] = [];
        const extractCoords = (geometry: any) => {
          if (geometry.type === "Polygon") {
            geometry.coordinates[0].forEach((c: any) => coords.push(c));
          } else if (geometry.type === "MultiPolygon") {
            geometry.coordinates.forEach((poly: any) =>
              poly[0].forEach((c: any) => coords.push(c))
            );
          }
        };
        extractCoords(data.geometry);

        if (coords.length > 0) {
          const bounds = coords.reduce((bounds, coord) => {
            return bounds.extend(coord as [number, number]);
          }, new maplibregl.LngLatBounds(coords[0], coords[0]));

          map.fitBounds(bounds, { padding: 50 });
        }
      }
    } catch (error) {
      console.error("Failed to fetch country:", error);
    }
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedCountry(null);
  }, []);

  const handleAddMarker = useCallback(
    (lat: number, lng: number) => {
      markers.addMarker(lat, lng);
    },
    [markers]
  );

  const handleMapMouseMove = useCallback(
    (e: any) => {
      if (isSelectingLocation) {
        setCursorPosition({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      }
    },
    [isSelectingLocation]
  );

  const handleMapClick = useCallback(
    (e: any) => {
      // Handle location selection mode
      if (isSelectingLocation) {
        setPoiLocation({ lat: e.lngLat.lat, lng: e.lngLat.lng });
        setIsSelectingLocation(false);
        setCursorPosition(undefined);
        return;
      }

      // Handle POI clicks
      if (e.features && e.features.length > 0) {
        const feature = e.features.find((f: any) => f.source === "poi-source");
        if (feature) {
          poiManager.handleMapClick(e);
          return;
        }
      }
    },
    [isSelectingLocation, poiManager]
  );

  const handleRequestLocation = useCallback(() => {
    setIsSelectingLocation(true);
    setCursorPosition(undefined);
  }, []);

  const handleClearCoordinates = useCallback(() => {
    setPoiLocation(undefined);
    setIsSelectingLocation(false);
    setCursorPosition(undefined);
  }, []);

  // POI Panel handlers
  const handleClosePOIPanel = useCallback(() => {
    setIsPOIPanelOpen(false);
    setPOIPanelMode("list"); // Reset to list mode when closing
    // Reset category filter after a brief delay to allow panel to close smoothly
    setTimeout(() => {
      setCategoryFilter(null);
    }, 100);
  }, []);

  // Handle POI panel mode change
  const handlePOIModeChange = useCallback((mode: "list" | "add" | "edit") => {
    setPOIPanelMode(mode as "list" | "add");
  }, []);

  return (
    <>
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: DEFAULT_CENTER[0],
          latitude: DEFAULT_CENTER[1],
          zoom: DEFAULT_ZOOM,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={tileProvider.style as any}
        onLoad={onMapLoad}
        attributionControl={false}
        onMouseMove={handleMapMouseMove}
        onClick={handleMapClick}
        cursor={isSelectingLocation ? "crosshair" : "grab"}
        interactiveLayerIds={["poi-layer"]}
      >
        {/* Selected Country Layer */}
        {selectedCountry && (
          <Source id="selected-country" type="geojson" data={selectedCountry}>
            <Layer {...selectedCountryFillStyle} />
            <Layer {...selectedCountryLineStyle} />
          </Source>
        )}

        {/* POI Layer */}
        <Source id="poi-source" type="geojson" data={poiManager.geoJsonData}>
          <Layer
            id="poi-layer"
            type="circle"
            paint={{
              "circle-radius": 8,
              "circle-color": ["get", "color"],
              "circle-stroke-width": 2,
              "circle-stroke-color": "#ffffff",
              "circle-opacity": 0.9,
            }}
          />
        </Source>
      </Map>

      {/* Loading overlay */}
      <MapLoadingSpinner />

      {/* UI Components */}
      <MapSearchBar
        onCountrySelect={handleCountrySelect}
        selectedCountry={selectedCountry}
        onClearSelection={handleClearSelection}
        onMeasurementClick={() => setIsMeasurementPanelOpen(true)}
        onPOIClick={() => {
          setPoiLocation(undefined);
          setCategoryFilter(null); // Clear category filter when opening general POI panel
          setPOIPanelMode("list"); // Set to list mode when opening general POI panel
          setIsPOIPanelOpen(true);
        }}
        isPOIPanelOpen={isPOIPanelOpen}
        onClosePOIPanel={handleClosePOIPanel}
      />

      <MapTopBar
        activeCategory={categoryFilter}
        onCategoryClick={(categoryId) => {
          // Map category IDs to POI categories (same as OpenLayers version)
          const categoryMapping: Record<string, POICategory> = {
            restaurants: "food-drink",
            hotels: "lodging",
            attractions: "tourism",
            transit: "transport",
          };

          const poiCategory = categoryMapping[categoryId.toLowerCase()];
          if (poiCategory) {
            // Toggle category filter - if same category clicked, clear filter
            setCategoryFilter((prev) =>
              prev === poiCategory ? null : poiCategory
            );
            setPOIPanelMode("list"); // Set to list mode when filtering by category
            setIsPOIPanelOpen(true);
          }
        }}
      />

      <MapDetailsPanel
        country={selectedCountry}
        onClose={handleClearSelection}
      />

      <MapPOIPanel
        isOpen={isPOIPanelOpen}
        onClose={handleClosePOIPanel}
        pois={poiManager.pois}
        filterCategory={categoryFilter}
        onAddPOI={poiManager.addPOI}
        onUpdatePOI={poiManager.updatePOI}
        onDeletePOI={poiManager.deletePOI}
        onClearAll={poiManager.clearAllPOIs}
        onExport={poiManager.exportGeoJSON}
        onImport={(file) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const json = JSON.parse(e.target?.result as string);
              poiManager.importGeoJSON(json);
            } catch (err) {
              console.error("Invalid JSON", err);
            }
          };
          reader.readAsText(file);
        }}
        onFlyTo={poiManager.flyToPOI}
        initialLat={poiLocation?.lat}
        initialLng={poiLocation?.lng}
        isSelectingLocation={isSelectingLocation}
        onRequestLocation={handleRequestLocation}
        onClearCoordinates={handleClearCoordinates}
        cursorLat={cursorPosition?.lat}
        cursorLng={cursorPosition?.lng}
        mode={poiPanelMode}
        onModeChange={handlePOIModeChange}
      />

      <MapMeasurementPanel
        isOpen={isMeasurementPanelOpen}
        onClose={() => setIsMeasurementPanelOpen(false)}
      />

      <MapControls />

      <MapTileSwitcher
        selectedProviderId={currentProviderId}
        onProviderChange={setProviderId}
      />

      <MapContextMenu
        isOpen={contextMenu.isOpen}
        position={contextMenu.position}
        onClose={contextMenu.close}
        onAddMarker={handleAddMarker}
        onStartMeasurement={() => {
          setIsMeasurementPanelOpen(true);
        }}
        onAddPOI={(lat, lng) => {
          setPoiLocation({ lat, lng });
          setPOIPanelMode("add"); // Set to add mode when adding from context menu
          setIsPOIPanelOpen(true);
          toast.success("Opening POI panel with selected location");
        }}
      />
    </>
  );
}

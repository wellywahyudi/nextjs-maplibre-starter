"use client";

import { memo, useState, useEffect } from "react";
import { Plus, Minus, Maximize2, Minimize2, Navigation } from "lucide-react";
import { useMapControls } from "@/hooks/useMapControls";
import { useGeolocation } from "@/hooks/useGeolocation";
import { cn } from "@/lib/utils";

/**
 * MapControls - Map control buttons at bottom right
 * Includes: Location, Zoom In/Out, Reset View, Fullscreen
 *
 * Uses project's useMapControls hook for map interactions
 * Memoized to prevent unnecessary re-renders
 */
export const MapControls = memo(function MapControls() {
    const { map, zoomIn, zoomOut, toggleFullscreen, resetView } =
        useMapControls();
    const { locateUser, isLocating, isAvailable } = useGeolocation();
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Listen for fullscreen changes
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    return (
        <div className="absolute bottom-24 sm:bottom-8 right-4 flex flex-col items-center gap-2 z-[900] pointer-events-auto">
            {/* Location Button */}
            <button
                onClick={locateUser}
                disabled={!isAvailable || isLocating}
                className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-zinc-800 shadow-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors",
                    isLocating && "animate-pulse",
                    (!isAvailable || isLocating) && "opacity-50 cursor-not-allowed"
                )}
                title="Find my location"
                aria-label="Find my location"
            >
                <Navigation
                    className={cn(
                        "h-4 w-4",
                        isLocating ? "text-blue-500" : "text-zinc-600 dark:text-zinc-300"
                    )}
                />
            </button>

            {/* Zoom Controls */}
            <div className="flex flex-col overflow-hidden rounded-lg bg-white dark:bg-zinc-800 shadow-lg">
                <button
                    onClick={zoomIn}
                    disabled={!map}
                    className="flex h-9 w-9 items-center justify-center border-b border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Zoom in"
                    aria-label="Zoom in"
                >
                    <Plus className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                </button>
                <button
                    onClick={zoomOut}
                    disabled={!map}
                    className="flex h-9 w-9 items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Zoom out"
                    aria-label="Zoom out"
                >
                    <Minus className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                </button>
            </div>

            {/* Reset View Button */}
            <button
                onClick={resetView}
                disabled={!map}
                className="flex h-9 w-9 items-center justify-center rounded bg-white dark:bg-zinc-800 shadow-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Reset view"
                aria-label="Reset view to default"
            >
                <svg
                    className="h-4 w-4 text-zinc-600 dark:text-zinc-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M3 21v-5h5" />
                </svg>
            </button>

            {/* Fullscreen Button */}
            <button
                onClick={toggleFullscreen}
                className="flex h-9 w-9 items-center justify-center rounded bg-white dark:bg-zinc-800 shadow-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
                {isFullscreen ? (
                    <Minimize2 className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                ) : (
                    <Maximize2 className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                )}
            </button>
        </div>
    );
});

MapControls.displayName = "MapControls";

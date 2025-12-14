"use client";

import { memo } from "react";
import { Utensils, Hotel, Compass, Bus } from "lucide-react";
import { MapThemeSwitcher } from "./MapThemeSwitcher";
import { MapUser } from "./MapUser";

const categories = [
  { icon: Utensils, label: "Restaurants", id: "restaurants" },
  { icon: Hotel, label: "Hotels", id: "hotels" },
  { icon: Compass, label: "Attractions", id: "attractions" },
  { icon: Bus, label: "Transit", id: "transit" },
] as const;

import type { POICategory } from "@/types/poi";

interface MapTopBarProps {
  onCategoryClick?: (categoryId: string) => void;
  activeCategory?: POICategory | null;
}

/**
 * MapTopBar - Top navigation bar with category pills and user menu
 * Memoized to prevent unnecessary re-renders
 *
 * Features:
 * - Clickable category pills to filter POIs
 */
export const MapTopBar = memo(function MapTopBar({
  onCategoryClick,
  activeCategory,
}: MapTopBarProps) {
  return (
    <div className="absolute left-4 right-4 top-4 flex items-center gap-2 z-[1000]">
      {/* Spacer for search bar */}
      <div className="w-[360px]" />

      {/* Category Pills */}
      <div className="hidden lg:flex items-center gap-2 overflow-x-auto pointer-events-auto">
        {categories.map((category) => {
          // Map category IDs to POI categories for comparison
          const categoryMapping: Record<string, POICategory> = {
            restaurants: "food-drink",
            hotels: "lodging",
            attractions: "tourism",
            transit: "transport",
          };

          const isActive = activeCategory === categoryMapping[category.id];

          return (
            <button
              key={category.id}
              onClick={() => onCategoryClick?.(category.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full backdrop-blur-sm px-4 py-2 text-sm font-medium transition-colors shadow-sm ${
                isActive
                  ? "bg-blue-500 text-white hover:bg-blue-600"
                  : "bg-white/70 dark:bg-gray-800/70 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800"
              }`}
            >
              <category.icon className="h-4 w-4" />
              {category.label}
            </button>
          );
        })}
      </div>

      {/* Right side icons */}
      <div className="hidden sm:flex ml-auto items-center gap-2 pointer-events-auto">
        {/* Theme Switcher */}
        <MapThemeSwitcher />

        {/* User Menu */}
        <MapUser />
      </div>
    </div>
  );
});

MapTopBar.displayName = "MapTopBar";

// src/utils/renderingUtils.tsx
import React from "react";
import {
  Unit,
  BuildingInstance,
  Buildings,
  Professions,
  BuildingType,
} from "../types/game";
import { TILE_SIZE, TILE_MARGIN, TERRAIN_HEIGHTS } from "./terrainSettings";
import { EnhancedTerrain } from "./terrainGenerator";

export interface AssetRenderOptions {
  selectedUnit: number | null;
  buildMode: BuildingType | null;
  onTileClick: (x: number, y: number) => void;
  BUILDINGS: Buildings;
  PROFESSIONS: Professions;
  onUnitClick?: (e: React.MouseEvent, unitId: number) => void;
}

/**
 * Renderuje pojedynczy asset (budynek lub jednostkę) na kafelku.
 * Budynki pozostają klikalne, ale kliknięcie ruchu (selectedUnit + brak buildMode)
 * zawsze przeskoczy do onTileClick.
 */
export const renderAsset = (
  type: "building" | "unit",
  item: BuildingInstance | Unit,
  x: number,
  y: number,
  terrainHeight: number,
  options: AssetRenderOptions
): React.ReactElement => {
  const {
    selectedUnit,
    buildMode,
    onTileClick,
    BUILDINGS,
    PROFESSIONS,
    onUnitClick,
  } = options;
  const isBuilding = type === "building";
  const config = isBuilding
    ? BUILDINGS[(item as BuildingInstance).type]
    : PROFESSIONS[(item as Unit).profession];

  const assetPath = isBuilding
    ? `/buildings/${(item as BuildingInstance).type.toLowerCase()}.png`
    : `/units/${(item as Unit).profession.toLowerCase()}.png`;
  const zIndex = (isBuilding ? 10 : 20) + Math.floor(terrainHeight);

  return (
    <div
      key={`${type}-${isBuilding ? `${x}-${y}` : (item as Unit).id}`}
      className="absolute pointer-events-auto"
      style={{
        bottom: 0,
        left: "50%",
        transform: `translate(-50%, -${terrainHeight}px)`,
        zIndex,
      }}
      onMouseDown={(e) => {
        // 1) kliknięcie jednostki → zawsze selekcja
        if (!isBuilding && onUnitClick) {
          e.stopPropagation();
          onUnitClick(e, (item as Unit).id);
          return;
        }
        // 2) kliknięcie budynku, gdy mamy wybraną jednostkę i nie w trybie budowy
        if (isBuilding && selectedUnit !== null && buildMode === null) {
          e.stopPropagation();
          onTileClick(x, y);
          return;
        }
        // 3) w przeciwnym razie pozwól na domyślną propagację (np. hover-info budynku)
      }}
      title={`${config.name}${
        !isBuilding ? ` – Zasięg: ${(config as any).visionRange}` : ""
      }`}
    >
      <div className="relative">
        {!isBuilding && selectedUnit === (item as Unit).id && (
          <div className="absolute bg-lime-500 border-2 border-green-900 w-4 h-4 bg-opacity-80 rounded-full" />
        )}
        <div
          style={{
            width: TILE_SIZE,
            height: TILE_SIZE,
            backgroundImage: `url(${assetPath})`,
            backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
          }}
        />
       
      </div>
    </div>
  );
};

/**
 * Zwraca wysokość terenu (w px) dla danej pozycji.
 */
export const getTerrainHeight = (
  x: number,
  y: number,
  terrain: EnhancedTerrain
): number => {
  const tile = terrain[`${x}-${y}`] || { type: "grass", variant: 0 };
  return TERRAIN_HEIGHTS[tile.type] || 0;
};

/**
 * Generuje klasy CSS dla kafelka w zależności od stanu gry.
 */
export const generateTileClasses = (
  isVisible: boolean,
  selectedUnit: number | null,
  buildMode: string | null,
  canBuild: boolean,
  canMove: boolean,
  isInRangeForUnit: boolean,
  hasUnit: boolean,
  isAllowedTerrain: boolean
): string => {
  let classes =
    "border border-gray-700 flex items-center justify-center relative cursor-pointer select-none";

  if (!isVisible) {
    return classes + " bg-gray-900 opacity-50";
  }

  if (selectedUnit && isVisible) {
    if (buildMode && canBuild) {
      classes += " ring-2 ring-yellow-400";
    } else if (!buildMode) {
      if (canMove) {
        classes += " ring-2 ring-blue-400";
      } else if (isInRangeForUnit && !hasUnit && !isAllowedTerrain) {
        classes += " ring-2 ring-red-400";
      }
    }
  }

  return classes;
};

/**
 * Hook do przeciągania mapy (bez zmian).
 */
export const useMapDragging = (onMapDrag: (dx: number, dy: number) => void) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });

  const handleStart = React.useCallback((x: number, y: number) => {
    setIsDragging(true);
    setDragStart({ x, y });
  }, []);

  const handleMove = React.useCallback(
    (x: number, y: number) => {
      if (!isDragging) return;
      const dx = x - dragStart.x;
      const dy = y - dragStart.y;
      onMapDrag(dx, dy);
      setDragStart({ x, y });
    },
    [isDragging, dragStart, onMapDrag]
  );

  const handleEnd = React.useCallback(() => setIsDragging(false), []);

  return { isDragging, handleStart, handleMove, handleEnd };
};

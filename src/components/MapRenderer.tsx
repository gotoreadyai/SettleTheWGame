// src/components/MapRenderer.tsx
import React, { useRef } from "react";
import { MapRendererProps } from "../types/game";
import {
  TILE_SIZE,
  TILE_MARGIN,
  MAP_HEIGHT,
  MAP_WIDTH,
} from "../utils/terrainSettings";
import {
  EnhancedTerrain,
  TerrainTile as TerrainTileType,
} from "../utils/terrainGenerator";
import TerrainTile from "./TerrainTile";
import {
  renderAsset,
  getTerrainHeight,
  useMapDragging,
} from "../utils/renderingUtils";

const MapRenderer: React.FC<MapRendererProps> = ({
  terrain,
  units,
  buildings,
  selectedUnit,
  buildMode,
  canBuild,
  isInRange,
  canMoveToTile,
  handleTileClick,
  setSelectedUnit,
  BUILDINGS,
  PROFESSIONS,
  fogOfWar,
  mapOffset,
  onMapDrag,
  setBuildMode, // <- destrukturyzujemy
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const { isDragging, handleStart, handleMove, handleEnd } =
    useMapDragging(onMapDrag);

  // Kliknięcie jednostki zawsze wyłącza tryb budowy
  const handleUnitClick = React.useCallback(
    (e: React.MouseEvent, unitId: number) => {
      e.stopPropagation();
      if (!isDragging) {
        setBuildMode(null);       // <-- wyłączenie trybu budowy
        setSelectedUnit(unitId);
      }
    },
    [isDragging, setSelectedUnit, setBuildMode]
  );

  const renderTile = (x: number, y: number) => {
    const key = `${x}-${y}`;
    const building = buildings[key];
    const unit = units.find((u) => u.x === x && u.y === y);
    const terrainTile: TerrainTileType = terrain[key] || { type: "grass", variant: 0 };
    const isVisible = fogOfWar[key] || false;
    const terrainHeight = getTerrainHeight(x, y, terrain);

    const selectedUnitObj = selectedUnit
      ? units.find((u) => u.id === selectedUnit)
      : null;
    const canBuildHere = buildMode ? canBuild(buildMode, x, y) : false;
    const canMoveHere =
      selectedUnitObj && !buildMode
        ? canMoveToTile(selectedUnitObj.id, x, y)
        : false;
    const isInRangeForUnit = selectedUnitObj
      ? isInRange(selectedUnitObj.x, selectedUnitObj.y, x, y)
      : false;
    const isAllowedTerrain = selectedUnitObj
      ? PROFESSIONS[selectedUnitObj.profession].allowedTerrain.includes(terrainTile.type)
      : false;

    let borderStyle = "";
    if (isVisible && selectedUnitObj) {
      if (buildMode && canBuildHere) {
        borderStyle = "border-2 border-green-400";
      } else if (buildMode && !canBuildHere) {
        borderStyle = "border-2 border-red-400/50 border-dashed";
      } else if (!buildMode && isInRangeForUnit) {
        if (canMoveHere && isAllowedTerrain) {
          borderStyle = "border-4 border-lime-400 border-dashed";
        } else {
          borderStyle = "border-2 border-red-400/50 border-dashed";
        }
      }
    }

    return (
      <div
        key={key}
        className={`relative cursor-pointer transition-all duration-200 ${isVisible ? '' : 'opacity-10'}`.trim()}
        style={{ width: TILE_SIZE, height: TILE_SIZE }}
        onMouseDown={(e) => {
          if (!isDragging) {
            e.stopPropagation();
            handleTileClick(x, y);
          }
        }}
        title={
          isVisible
            ? `${terrainTile.type} v${terrainTile.variant + 1} (${x},${y}) h:${terrainHeight}`
            : 'Nieodkryty'
        }
      >
        {isVisible ? (
          <TerrainTile terrainTile={terrainTile} x={x} y={y} />
        ) : (
          <div className="absolute inset-0 bg-black opacity-60 flex items-center justify-center">
            <span className="text-gray-400 text-xs">?</span>
          </div>
        )}

        {building && isVisible &&
          renderAsset('building', building, x, y, terrainHeight, {
            selectedUnit,
            buildMode,
            onTileClick: handleTileClick,
            BUILDINGS,
            PROFESSIONS,
          })}

        {unit &&
          renderAsset('unit', unit, x, y, terrainHeight, {
            selectedUnit,
            buildMode,
            onTileClick: handleTileClick,
            BUILDINGS,
            PROFESSIONS,
            onUnitClick: handleUnitClick,
          })}

        {borderStyle && (
          <div
            className={`absolute inset-0 pointer-events-none ${borderStyle} rounded-sm`}
            style={{
              zIndex: 1000,
              transform: `translateY(-${terrainHeight}px)`,
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div
        ref={mapRef}
        className={`inline-grid ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          gridTemplateColumns: `repeat(${MAP_WIDTH}, ${TILE_SIZE}px)`,
          gap: `${TILE_MARGIN}px`,
          transform: `translate(${mapOffset.x}px, ${mapOffset.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.1s ease-out',
        }}
        onMouseDown={(e) => e.button === 0 && handleStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={(e) =>
          e.touches.length === 1 && handleStart(e.touches[0].clientX, e.touches[0].clientY)
        }
        onTouchMove={(e) =>
          e.touches.length === 1 && handleMove(e.touches[0].clientX, e.touches[0].clientY)
        }
        onTouchEnd={handleEnd}
      >
        {Array.from({ length: MAP_HEIGHT }).map((_, y) =>
          Array.from({ length: MAP_WIDTH }).map((__, x) => renderTile(x, y))
        )}
      </div>

      {/* Minimap */}
      <div className="absolute top-4 right-4 w-32 h-24 bg-gray-800 bg-opacity-80 border border-gray-600 rounded p-2">
        <div className="text-xs text-gray-300">
          <div>Mapa {MAP_WIDTH}x{MAP_HEIGHT}</div>
          <div className="text-green-400">🟢 Zasięg</div>
          <div className="text-blue-400">🔵 Wysokość</div>
          <div className="text-yellow-400">👆 Kliknij jednostkę</div>
        </div>
      </div>
    </div>
  );
};

export default MapRenderer;

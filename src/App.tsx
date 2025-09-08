// src/App.tsx
import React, { useState, useCallback } from "react";
import MapRenderer from "./components/MapRenderer";
import Sidebar from "./components/Sidebar";
import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from "./utils/terrainSettings";
import { BUILDINGS, PROFESSIONS, BUILD_PERMISSIONS } from "./InitConfig";
import { centerMapOnUnitById, clampMapOffset } from "./utils/mapUtils";
import { useGameLogic } from "./hooks/useGameLogic";

const SettleGame: React.FC = () => {
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });

  const {
    units,
    buildings,
    selectedUnit,
    buildMode,
    turn,
    terrain,
    fogOfWar,
    setSelectedUnit,
    setBuildMode,
    handleTileClick,
    canBuild,
    canMoveToTile,
    isInRange,
  } = useGameLogic();

  const handleMapDrag = useCallback((deltaX: number, deltaY: number) => {
    setMapOffset(prev => {
      const newOffset = { x: prev.x + deltaX, y: prev.y + deltaY };
      return clampMapOffset(newOffset, MAP_WIDTH, MAP_HEIGHT, TILE_SIZE);
    });
  }, []);

  const centerMapOnUnit = useCallback((unitId: number) => {
    const newOffset = centerMapOnUnitById(unitId, units, TILE_SIZE);
    if (newOffset) {
      setMapOffset(clampMapOffset(newOffset, MAP_WIDTH, MAP_HEIGHT, TILE_SIZE));
    }
  }, [units]);

  const handleUnitSelect = useCallback((unitId: number | null) => {
    setSelectedUnit(unitId);
    if (unitId) centerMapOnUnit(unitId);
  }, [setSelectedUnit, centerMapOnUnit]);

  const resetMapPosition = useCallback(() => setMapOffset({ x:0, y:0 }), []);
  const centerOnSelectedUnit = useCallback(() => {
    if (selectedUnit) centerMapOnUnit(selectedUnit);
  }, [selectedUnit, centerMapOnUnit]);

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar
        turn={turn}
        units={units}
        selectedUnit={selectedUnit}
        setSelectedUnit={handleUnitSelect}
        buildMode={buildMode}
        setBuildMode={setBuildMode}
        BUILDINGS={BUILDINGS}
        PROFESSIONS={PROFESSIONS}
        BUILD_PERMISSIONS={BUILD_PERMISSIONS}
        MAP_WIDTH={MAP_WIDTH}
        MAP_HEIGHT={MAP_HEIGHT}
        terrain={terrain}
        fogOfWar={fogOfWar}
        canBuild={canBuild}
      />

      <div className="flex-1 relative overflow-hidden">
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
          <button
            onClick={resetMapPosition}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm border border-gray-600"
            title="Resetuj pozycję mapy"
          >🏠 Reset</button>
          {selectedUnit && (
            <button
              onClick={centerOnSelectedUnit}
              className="px-3 py-1 bg-blue-700 hover:bg-blue-600 rounded text-sm border border-blue-600"
              title="Wycentruj na wybranej jednostce"
            >🎯 Centruj</button>
          )}
        </div>

        <div className="w-full h-full p-4">
          <MapRenderer
            terrain={terrain}
            units={units}
            buildings={buildings}
            selectedUnit={selectedUnit}
            buildMode={buildMode}
            canBuild={canBuild}
            isInRange={isInRange}
            canMoveToTile={canMoveToTile}
            handleTileClick={handleTileClick}
            setSelectedUnit={handleUnitSelect}
            BUILDINGS={BUILDINGS}
            PROFESSIONS={PROFESSIONS}
            fogOfWar={fogOfWar}
            mapOffset={mapOffset}
            onMapDrag={handleMapDrag}
            /** przekazujemy do MapRenderer możliwość zmiany trybu budowy */
            setBuildMode={setBuildMode}
          />
        </div>
      </div>
    </div>
  );
};

export default SettleGame;
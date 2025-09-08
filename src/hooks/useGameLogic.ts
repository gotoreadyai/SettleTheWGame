// src/hooks/useGameLogic.ts
import { useState, useEffect, useCallback } from "react";
import {
  Unit,
  PlacedBuildings,
  BuildingType,
  FogOfWar,
  EnhancedTerrain,
  ResourceType,
  ResourceSlot,
} from "../types/game";
import { generateTerrain } from "../utils/terrainGenerator";
import {
  BUILDINGS,
  PROFESSIONS,
  INITIAL_UNIT_INVENTORY,
} from "../InitConfig";
import {
  isInRange,
  calculateFogOfWar,
  canUnitMoveTo,
  canBuildAt as baseCanBuildAt,
} from "../utils/gameUtils";

// Maksymalna pojemność jednego slotu
const SLOT_CAPACITY = 10;

// Konwertuje tablicę slotów do obiektu ResourceType→number
const slotsToResources = (inv: ResourceSlot[]) =>
  inv.reduce((acc, s) => {
    acc[s.type] = (acc[s.type] || 0) + s.amount;
    return acc;
  }, {} as Record<ResourceType, number>);

// Inicjalizacja jednostki — magazyn zdefiniowany w INITIAL_UNIT_INVENTORY
const initUnit = (
  id: number,
  x: number,
  y: number,
  profession: keyof typeof PROFESSIONS
): Unit => {
  const inv = INITIAL_UNIT_INVENTORY[profession] || [];
  return {
    id,
    x,
    y,
    profession,
    inventorySlots: inv.length,
    inventory: inv.slice(),
  };
};

export const useGameLogic = () => {
  const [units, setUnits] = useState<Unit[]>([
    initUnit(1, 5, 5, "BUILDER"),
    initUnit(2, 7, 3, "FARMER"),
    initUnit(3, 3, 7, "MINER"),
    initUnit(4, 8, 8, "WORKER"),
  ]);
  const [buildings, setBuildings] = useState<PlacedBuildings>({});
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [buildMode, setBuildMode] = useState<BuildingType | null>(null);
  const [turn, setTurn] = useState<number>(1);
  const [terrain, setTerrain] = useState<EnhancedTerrain>({});
  const [fogOfWar, setFogOfWar] = useState<FogOfWar>({});

  // Inicjalizacja terenu\  
  useEffect(() => {
    const raw = generateTerrain();
    const enriched: EnhancedTerrain = {};
    Object.entries(raw).forEach(([key, tile]) => {
      enriched[key] = { ...tile, resourceSlots: 1, resources: [] };
    });
    setTerrain(enriched);
    setFogOfWar(calculateFogOfWar(units));
  }, []);

  useEffect(() => {
    setFogOfWar(calculateFogOfWar(units, fogOfWar));
  }, [units]);

  // Produkcja → kafelki
  const processProduction = useCallback(() => {
    setTerrain(prev => {
      const next = { ...prev };
      units.forEach(u => {
        const key = `${u.x}-${u.y}`;
        const b = buildings[key];
        if (!b) return;
        const def = BUILDINGS[b.type];
        if (!def.produces) return;
        const amount = 1 + (PROFESSIONS[u.profession].bonus[b.type] || 0);
        for (let i = 0; i < amount; i++) {
          const tile = next[key];
          const slot = tile.resources.find(
            s => s.type === def.produces && s.amount < SLOT_CAPACITY
          );
          if (slot) slot.amount++;
          else if (tile.resources.length < tile.resourceSlots) {
            tile.resources.push({ type: def.produces, amount: 1 });
          }
        }
      });
      return next;
    });
  }, [units, buildings]);

  // Ruch
  const canMoveToTileCb = useCallback(
    (unitId: number, x: number, y: number) =>
      canUnitMoveTo(
        units.find(u => u.id === unitId)!,
        x,
        y,
        units,
        terrain,
        fogOfWar
      ),
    [units, terrain, fogOfWar]
  );

  const moveUnit = useCallback(
    (id: number, x: number, y: number) => {
      if (!canMoveToTileCb(id, x, y)) return;
      let gathered: ResourceSlot[] = [];
      setTerrain(prev => {
        const next = { ...prev };
        gathered = next[`${x}-${y}`].resources.splice(0);
        return next;
      });
      setUnits(prev =>
        prev.map(u =>
          u.id === id
            ? { ...u, x, y, inventory: [...u.inventory, ...gathered] }
            : u
        )
      );
      setFogOfWar(calculateFogOfWar(units, fogOfWar));
      processProduction();
      setTurn(t => t + 1);
    },
    [canMoveToTileCb, units, fogOfWar, processProduction]
  );

  // Budowa
  const canBuild = useCallback(
    (type: BuildingType, x: number, y: number) => {
      if (selectedUnit === null) return false;
      const unit = units.find(u => u.id === selectedUnit)!;
      if (
        !baseCanBuildAt(
          type,
          x,
          y,
          unit,
          buildings,
          terrain,
          fogOfWar,
          slotsToResources(unit.inventory)
        )
      ) {
        return false;
      }
      return true;
    },
    [selectedUnit, units, buildings, terrain, fogOfWar]
  );

  const buildStructure = useCallback(
    (type: BuildingType, x: number, y: number) => {
      if (!canBuild(type, x, y) || selectedUnit === null) return;
      const unit = units.find(u => u.id === selectedUnit)!;
      const cost = BUILDINGS[type].cost;
      const newInv = unit.inventory.map(s => ({ ...s }));
      Object.entries(cost).forEach(([res, amt]) => {
        let rem = amt as number;
        for (const slot of newInv) {
          if (slot.type === res && rem > 0) {
            const take = Math.min(slot.amount, rem);
            slot.amount -= take;
            rem -= take;
          }
        }
      });
      const cleaned = newInv.filter(s => s.amount > 0);

      const key = `${x}-${y}`, def = BUILDINGS[type];
      setBuildings(prev => ({ ...prev, [key]: { type, x, y } }));
      setTerrain(prev => {
        const next = { ...prev };
        next[key].resourceSlots += def.slotExtension || 1;
        return next;
      });
      setUnits(prev =>
        prev.map(u =>
          u.id === selectedUnit
            ? { ...u, inventory: cleaned, inventorySlots: cleaned.length }
            : u
        )
      );

      processProduction();
      setTurn(t => t + 1);
    },
    [canBuild, selectedUnit, units, buildings, terrain, fogOfWar, processProduction]
  );

  // Obsługa kliknięcia kafelka
  const handleTileClick = useCallback(
    (x: number, y: number) => {
      const key = `${x}-${y}`;
      if (!fogOfWar[key]) return;
      if (buildMode && selectedUnit !== null) {
        buildStructure(buildMode, x, y);
      } else if (!buildMode && selectedUnit !== null) {
        moveUnit(selectedUnit, x, y);
      }
    },
    [fogOfWar, buildMode, selectedUnit, buildStructure, moveUnit]
  );

  return {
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
    canMoveToTile: canMoveToTileCb,
    isInRange,
    moveUnit,
    buildStructure,
  };
};
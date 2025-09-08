// src/utils/gameUtils.ts - Utility functions dla logiki gry
import { 
    Unit, 
    PlacedBuildings, 
    BuildingType, 
    ProfessionType, 
    TerrainType,
    FogOfWar,
    Resources
  } from "../types/game";
  import { BUILDINGS, PROFESSIONS } from "../InitConfig";
  import { MAP_WIDTH, MAP_HEIGHT } from "./terrainSettings";
  
  /**
   * Sprawdza czy pozycja jest w zasięgu
   */
  export const isInRange = (fx: number, fy: number, tx: number, ty: number, r = 1): boolean =>
    Math.abs(fx - tx) + Math.abs(fy - ty) <= r;
  
  /**
   * Sprawdza czy jednostka może poruszać się po danym terenie
   */
  export const canUnitMoveToTerrain = (profession: ProfessionType, terrainType: TerrainType): boolean => {
    const allowedTerrain = PROFESSIONS[profession]?.allowedTerrain || [];
    return allowedTerrain.includes(terrainType);
  };
  
  /**
   * Sprawdza czy w pobliżu są wymagane budynki
   */
  export const hasRequiredBuildingNearby = (
    type: BuildingType,
    x: number,
    y: number,
    buildings: PlacedBuildings
  ): boolean => {
    const required = BUILDINGS[type].requires;
    if (!required) return true;
  
    for (const [requiredType, range] of Object.entries(required)) {
      let found = false;
      for (let dx = -range; dx <= range; dx++) {
        for (let dy = -range; dy <= range; dy++) {
          const dist = Math.abs(dx) + Math.abs(dy);
          if (dist <= range) {
            const key = `${x + dx}-${y + dy}`;
            if (buildings[key]?.type === (requiredType as BuildingType)) {
              found = true;
              break;
            }
          }
        }
        if (found) break;
      }
      if (!found) return false;
    }
    return true;
  };
  
  /**
   * Oblicza fog of war dla jednostek
   */
  export const calculateFogOfWar = (units: Unit[], existingFog: FogOfWar = {}): FogOfWar => {
    const newFog = { ...existingFog };
    
    units.forEach(unit => {
      const visionRange = PROFESSIONS[unit.profession].visionRange || 2;
      
      for (let dx = -visionRange; dx <= visionRange; dx++) {
        for (let dy = -visionRange; dy <= visionRange; dy++) {
          const distance = Math.abs(dx) + Math.abs(dy);
          if (distance <= visionRange) {
            const x = unit.x + dx;
            const y = unit.y + dy;
            
            if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
              const key = `${x}-${y}`;
              newFog[key] = true;
            }
          }
        }
      }
    });
    
    return newFog;
  };
  
  /**
   * Oblicza produkcję zasobów
   */
  export const calculateProduction = (units: Unit[], buildings: PlacedBuildings): Partial<Resources> => {
    const production: Partial<Resources> = {};
    
    units.forEach((unit) => {
      const key = `${unit.x}-${unit.y}`;
      const building = buildings[key];
      
      if (building && building.type in BUILDINGS) {
        const buildingDef = BUILDINGS[building.type];
        const producedResource = buildingDef.produces;
        
        if (producedResource) {
          let amount = 1;
          const bonus = PROFESSIONS[unit.profession]?.bonus?.[building.type];
          if (bonus) amount += bonus;
          
          production[producedResource] = (production[producedResource] || 0) + amount;
        }
      }
    });
    
    return production;
  };
  
  /**
   * Sprawdza czy jednostka może się ruszyć na dane pole
   */
  export const canUnitMoveTo = (
    unit: Unit,
    targetX: number,
    targetY: number,
    units: Unit[],
    terrain: any,
    fogOfWar: FogOfWar
  ): boolean => {
    // Sprawdź zasięg
    if (!isInRange(unit.x, unit.y, targetX, targetY)) return false;
  
    // Sprawdź czy pole jest odkryte
    const key = `${targetX}-${targetY}`;
    if (!fogOfWar[key]) return false;
  
    // Sprawdź czy nie ma innej jednostki
    const occupiedByUnit = units.find((u) => u.x === targetX && u.y === targetY);
    if (occupiedByUnit) return false;
  
    // Sprawdź teren
    const terrainTile = terrain[key] || { type: "grass", variant: 0 };
    if (!canUnitMoveToTerrain(unit.profession, terrainTile.type)) return false;
  
    return true;
  };
  
  /**
   * Sprawdza czy można zbudować budynek na danej pozycji
   */
  export const canBuildAt = (
    buildingType: BuildingType,
    x: number,
    y: number,
    unit: Unit,
    buildings: PlacedBuildings,
    terrain: any,
    fogOfWar: FogOfWar,
    resources: Resources
  ): boolean => {
    const building = BUILDINGS[buildingType];
    const key = `${x}-${y}`;
  
    // Podstawowe sprawdzenia
    if (buildings[key] || !isInRange(unit.x, unit.y, x, y)) return false;
  
    // Sprawdź czy jednostka może budować
    const profession = PROFESSIONS[unit.profession];
    if (!profession.canBuild) return false;
  
    // Sprawdź wymagane budynki w pobliżu
    if (!hasRequiredBuildingNearby(buildingType, x, y, buildings)) return false;
  
    // Sprawdź teren
    const terrainTile = terrain[key] || { type: "grass", variant: 0 };
    if (terrainTile.type === "water") return false;
  
    // Sprawdź fog of war
    if (!fogOfWar[key]) return false;
  
    // Sprawdź zasoby
    return Object.entries(building.cost).every(([resource, cost]) => {
      const resourceKey = resource as keyof Resources;
      return resources[resourceKey] >= (cost as number);
    });
  };
  
  /**
   * Wyszukuje jednostkę po ID
   */
  export const findUnitById = (units: Unit[], id: number): Unit | undefined => {
    return units.find(unit => unit.id === id);
  };
  
  /**
   * Wyszukuje budynek na danej pozycji
   */
  export const findBuildingAt = (buildings: PlacedBuildings, x: number, y: number): any => {
    const key = `${x}-${y}`;
    return buildings[key];
  };
  
  /**
   * Oblicza statystyki eksploracji
   */
  export const calculateExplorationStats = (fogOfWar: FogOfWar) => {
    const totalTiles = MAP_WIDTH * MAP_HEIGHT;
    const exploredTiles = Object.values(fogOfWar).filter(Boolean).length;
    const explorationPercentage = Math.round((exploredTiles / totalTiles) * 100);
    
    return {
      totalTiles,
      exploredTiles,
      explorationPercentage
    };
  };
  
  /**
   * Waliduje pozycję na mapie
   */
  export const isValidPosition = (x: number, y: number): boolean => {
    return x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT;
  };
  
  /**
   * Generuje klucz pozycji
   */
  export const getPositionKey = (x: number, y: number): string => `${x}-${y}`;
  
  /**
   * Parsuje klucz pozycji
   */
  export const parsePositionKey = (key: string): { x: number, y: number } => {
    const [x, y] = key.split('-').map(Number);
    return { x, y };
  };
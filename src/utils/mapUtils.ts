// src/utils/mapUtils.ts
import { Unit } from "../types/game";

/**
 * Oblicza offset potrzebny do wycentrowania mapy na danej pozycji
 */
export const calculateCenterOffset = (
  x: number, 
  y: number, 
  tileSize: number = 64,
  viewportWidth: number = window.innerWidth,
  viewportHeight: number = window.innerHeight
) => {
  return {
    x: -x * tileSize + viewportWidth / 2,
    y: -y * tileSize + viewportHeight / 2
  };
};

/**
 * Centruje mapę na wybranej jednostce
 */
export const centerMapOnUnit = (
  unit: Unit,
  tileSize: number = 64,
  viewportWidth: number = window.innerWidth,
  viewportHeight: number = window.innerHeight
) => {
  return calculateCenterOffset(unit.x, unit.y, tileSize, viewportWidth, viewportHeight);
};

/**
 * Centruje mapę na wybranej jednostce z ID
 */
export const centerMapOnUnitById = (
  unitId: number,
  units: Unit[],
  tileSize: number = 64,
  viewportWidth: number = window.innerWidth,
  viewportHeight: number = window.innerHeight
) => {
  const unit = units.find(u => u.id === unitId);
  if (!unit) return null;
  
  return centerMapOnUnit(unit, tileSize, viewportWidth, viewportHeight);
};

/**
 * Ogranicza offset mapy do granic
 */
export const clampMapOffset = (
  offset: { x: number; y: number },
  mapWidth: number,
  mapHeight: number,
  tileSize: number = 64,
  margin: number = 200
) => {
  return {
    x: Math.max(-mapWidth * tileSize, Math.min(margin, offset.x)),
    y: Math.max(-mapHeight * tileSize, Math.min(margin, offset.y))
  };
};
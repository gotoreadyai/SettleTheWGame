// src/InitConfig.ts
import { BuildingDefinition, Buildings, Professions, BuildPermissions, ResourceSlot, ProfessionType } from "./types/game";

export const BUILDINGS: Buildings = {
  FACTORY: {
    name: "Fabryka",
    icon: "🏭",
    cost: { WOOD: 5, STONE: 3 },
    produces: "GOODS",
    slotExtension: 1,
  },
  FOUNDRY: {
    name: "Huta",
    icon: "🔥",
    cost: { STONE: 8, WOOD: 2 },
    produces: "METAL",
    slotExtension: 1,
  },
  SAWMILL: {
    name: "Tartak",
    icon: "🪚",
    cost: { STONE: 3, WOOD: 2 },
    produces: "WOOD",
    slotExtension: 1,
  },
  MINE: {
    name: "Kopalnia",
    icon: "⛏️",
    cost: { WOOD: 4, STONE: 2 },
    produces: "STONE",
    slotExtension: 1,
  },
  GRAIN_FARM: {
    name: "Farma zbóż",
    icon: "🌾",
    cost: { WOOD: 3, STONE: 1 },
    produces: "GRAIN",
    requires: { CITY: 2 },
    slotExtension: 1,
  },
  COTTON_FARM: {
    name: "Farma bawełny",
    icon: "🌱",
    cost: { WOOD: 3, STONE: 1 },
    produces: "COTTON",
    slotExtension: 1,
  },
  SUGAR_FARM: {
    name: "Farma cukru",
    icon: "🧁",
    cost: { WOOD: 3, STONE: 1 },
    produces: "SUGAR",
    slotExtension: 1,
  },
  TOBACCO_FARM: {
    name: "Farma tytoniu",
    icon: "🚬",
    cost: { WOOD: 3, STONE: 1 },
    produces: "TOBACCO",
    slotExtension: 1,
  },
  CITY: {
    name: "Miasto",
    icon: "🏙️",
    cost: { WOOD: 10, STONE: 10, FOOD: 5 },
    produces: "FOOD",
    slotExtension: 1,
  },
};

export const PROFESSIONS: Professions = {
  BUILDER: {
    name: "Budowniczy",
    icon: "🏗️",
    bonus: { FACTORY: 1, FOUNDRY: 1 },
    canBuild: true,
    allowedTerrain: ["grass", "desert", "hill"],
    visionRange: 2,
  },
  FARMER: {
    name: "Rolnik",
    icon: "👨‍🌾",
    bonus: { GRAIN_FARM: 2, COTTON_FARM: 2, SUGAR_FARM: 2, TOBACCO_FARM: 2 },
    canBuild: true,
    allowedTerrain: ["grass", "desert"],
    visionRange: 3,
  },
  MINER: {
    name: "Górnik",
    icon: "⛏️",
    bonus: { MINE: 3 },
    canBuild: true,
    allowedTerrain: ["hill", "mountain", "grass"],
    visionRange: 1,
  },
  LUMBERJACK: {
    name: "Drwal",
    icon: "🪓",
    bonus: { SAWMILL: 2 },
    canBuild: true,
    allowedTerrain: ["grass", "hill"],
    visionRange: 2,
  },
  WORKER: {
    name: "Robotnik",
    icon: "👷",
    bonus: {},
    canBuild: false,
    allowedTerrain: ["grass", "desert", "hill"],
    visionRange: 2,
  },
};

export const BUILD_PERMISSIONS: BuildPermissions = {
  BUILDER: ["FACTORY", "FOUNDRY", "CITY"],
  FARMER: ["GRAIN_FARM", "COTTON_FARM", "SUGAR_FARM", "TOBACCO_FARM"],
  MINER: ["MINE"],
  LUMBERJACK: ["SAWMILL"],
  WORKER: [],
};

/**
 * Startowe zasoby dla każdej profesji.
 * Każdy wpis to jeden slot { type, amount }.
 */
export const INITIAL_UNIT_INVENTORY: Record<ProfessionType, ResourceSlot[]> = {
  BUILDER: [
    { type: "WOOD", amount: 5 },
    { type: "STONE", amount: 3 },
  ],
  FARMER: [
    { type: "WOOD", amount: 3 },
    { type: "STONE", amount: 1 },
  ],
  MINER: [
    { type: "WOOD", amount: 10 },
    { type: "STONE", amount: 10 },
  ],
  LUMBERJACK: [
    { type: "WOOD", amount: 3 },
    { type: "STONE", amount: 2 },
  ],
  WORKER: [],
};

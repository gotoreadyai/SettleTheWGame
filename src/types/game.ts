// src/types/game.ts
export type ResourceType =
  | "WOOD"
  | "STONE"
  | "FOOD"
  | "GOODS"
  | "METAL"
  | "GRAIN"
  | "COTTON"
  | "SUGAR"
  | "TOBACCO";

// jeden slot zasobu, z typem i ilością (max 10)
export interface ResourceSlot {
  type: ResourceType;
  amount: number;
}

export interface Resources extends Record<ResourceType, number> {}

export type TerrainType = "water" | "grass" | "desert" | "hill" | "mountain";

export interface TerrainTile {
  type: TerrainType;
  variant: number;
  resourceSlots: number;     // ile slotów na surowce
  resources: ResourceSlot[]; // zawartość slotów
}
export type EnhancedTerrain = Record<string, TerrainTile>;

export type ProfessionType =
  | "BUILDER"
  | "FARMER"
  | "MINER"
  | "LUMBERJACK"
  | "WORKER";

export interface Profession {
  name: string;
  icon: string;
  bonus: Partial<Record<BuildingType, number>>;
  canBuild: boolean;
  allowedTerrain: TerrainType[];
  visionRange: number;
}
export type Professions = Record<ProfessionType, Profession>;

export type BuildingType =
  | "FACTORY"
  | "FOUNDRY"
  | "SAWMILL"
  | "MINE"
  | "GRAIN_FARM"
  | "COTTON_FARM"
  | "SUGAR_FARM"
  | "TOBACCO_FARM"
  | "CITY";

export interface BuildingDefinition {
  name: string;
  icon: string;
  cost: Partial<Resources>;
  produces: ResourceType | null;
  requires?: Partial<Record<BuildingType, number>>;
  slotExtension?: number;
}
export type Buildings = Record<BuildingType, BuildingDefinition>;

export interface BuildingInstance {
  type: BuildingType;
  x: number;
  y: number;
}
export type PlacedBuildings = Record<string, BuildingInstance>;

export interface Unit {
  id: number;
  x: number;
  y: number;
  profession: ProfessionType;
  inventorySlots: number;      // ile slotów ma magazyn
  inventory: ResourceSlot[];    // zawartość magazynu
}

export type BuildPermissions = Record<ProfessionType, BuildingType[]>;
export type FogOfWar = Record<string, boolean>;

export type IsInRangeFunction = (
  fx: number,
  fy: number,
  tx: number,
  ty: number,
  r?: number
) => boolean;

// propsy komponentów – teraz TerrainTile jako EnhancedTerrain
export interface MapRendererProps {
  terrain: EnhancedTerrain;
  units: Unit[];
  buildings: PlacedBuildings;
  selectedUnit: number | null;
  buildMode: BuildingType | null;
  canBuild: (type: BuildingType, x: number, y: number) => boolean;
  isInRange: IsInRangeFunction;
  canMoveToTile: (unitId: number, x: number, y: number) => boolean;
  handleTileClick: (x: number, y: number) => void;
  setSelectedUnit: (unitId: number | null) => void;
  BUILDINGS: Buildings;
  PROFESSIONS: Professions;
  fogOfWar: FogOfWar;
  mapOffset: { x: number; y: number };
  onMapDrag: (dx: number, dy: number) => void;
  /** nowe: pozwala MapRendererowi wyłączyć tryb budowy */
  setBuildMode: (type: BuildingType | null) => void;
}
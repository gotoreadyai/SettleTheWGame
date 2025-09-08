// src/utils/terrainGenerator.ts
import { TerrainType } from "../types/game";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  TERRAIN_TILE_SIZE,
  TERRAIN_TILESET_CONFIG,
} from "./terrainSettings";

/**
 * Pojedynczy kafel terenu z typem i wariantem.
 */
export interface TerrainTile {
  type: TerrainType;
  variant: number;
}

export type EnhancedTerrain = Record<string, TerrainTile>;

/**
 * Opcje generacji terenu:
 * - landPercent: udział lądu w mapie (0–1, domyślnie 0.2)
 * - scale: skala noise (mniejsza → większe obszary, domyślnie 0.05)
 * - baseOctaves: liczba oktaw dla głównej maski (domyślnie 4)
 * - mountainCutoff: próg wysokości dla gór (0–1, domyślnie 0.75)
 * - hillCutoff: próg wysokości dla pagórków (0–1, domyślnie 0.5)
 * - desertCutoff: próg wilgotności dla pustyń (0–1, domyślnie 0.3)
 * - smoothingIterations: liczba iteracji wygładzania (domyślnie 2)
 */
export interface TerrainOptions {
  landPercent?: number;
  scale?: number;
  baseOctaves?: number;
  mountainCutoff?: number;
  hillCutoff?: number;
  desertCutoff?: number;
  smoothingIterations?: number;
}

// Prosty noise oparty na funkcji sinus
const noise = (x: number, y: number): number => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
  return Math.abs(n - Math.floor(n));
};

// Noise z oktawami
const octaveNoise = (x: number, y: number, octaves = 4): number => {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let max = 0;
  for (let i = 0; i < octaves; i++) {
    value += noise(x * frequency, y * frequency) * amplitude;
    max += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / max;
};

/**
 * Generuje mapę terenu i usuwa pojedyncze piksele przez wygładzanie.
 */
export const generateTerrain = (
  options: TerrainOptions = {}
): EnhancedTerrain => {
  const {
    landPercent = 0.6,
    scale = 0.05,
    baseOctaves = 4,
    mountainCutoff = 0.75,
    hillCutoff = 0.5,
    desertCutoff = 0.3,
    smoothingIterations = 2,
  } = options;

  const terrain: EnhancedTerrain = {};
  const noiseScale = scale;

  // Faza 1: podstawowa generacja
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const key = `${x}-${y}`;
      const baseMask = octaveNoise(x * noiseScale, y * noiseScale, baseOctaves);
      const heightMask = octaveNoise(x * noiseScale * 2 + 50, y * noiseScale * 2 + 50, 2);
      const moistureMask = octaveNoise(x * noiseScale * 3 + 100, y * noiseScale * 3 + 100, 2);

      // Ląd jeśli baseMask > próg
      const isLand = baseMask > (1 - landPercent);
      let type: TerrainType;

      if (!isLand) {
        type = "water";
      } else if (heightMask > mountainCutoff) {
        type = "mountain";
      } else if (heightMask > hillCutoff) {
        type = "hill";
      } else if (moistureMask < desertCutoff) {
        type = "desert";
      } else {
        type = "grass";
      }

      const variants = TERRAIN_TILESET_CONFIG[type].variants;
      const variant = Math.floor(noise(x + y, x - y) * variants);
      terrain[key] = { type, variant };
    }
  }

  // Faza 2: wygładzanie (usuwanie pojedynczych pikseli)
  for (let iter = 0; iter < smoothingIterations; iter++) {
    const copy: EnhancedTerrain = { ...terrain };
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const key = `${x}-${y}`;
        const current = terrain[key].type;
        let sameCount = 0;
        const counts: Record<string, number> = {};
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT) {
            const t = terrain[`${nx}-${ny}`].type;
            counts[t] = (counts[t] || 0) + 1;
            if (t === current) sameCount++;
          }
        });
        if (sameCount < 1) {
          let majority = current;
          let maxCount = 0;
          for (const t in counts) {
            if (counts[t] > maxCount) {
              maxCount = counts[t];
              majority = t as TerrainType;
            }
          }
          const vars = TERRAIN_TILESET_CONFIG[majority].variants;
          const newVar = Math.floor(noise(x + y, x - y) * vars);
          copy[key] = { type: majority, variant: newVar };
        }
      }
    }
    Object.assign(terrain, copy);
  }

  return terrain;
};

/**
 * Zwraca pozycję sprite'a w tilesetcie.
 */
export const getTilePosition = (tile: TerrainTile) => {
  const cfg = TERRAIN_TILESET_CONFIG[tile.type];
  return {
    x: tile.variant * TERRAIN_TILE_SIZE,
    y: cfg.row * TERRAIN_TILE_SIZE,
  };
};

/**
 * Przykładowe konfiguracje bez trybu `mode`, tylko wygładzanie:
 *
 * // Domyślnie kontynent (~80% lądu), 2 iteracje wygładzania
 * generateTerrain();
 *
 * // Więcej wody (~70% lądu), mniej oktaw
 * generateTerrain({ landPercent: 0.7, baseOctaves: 3 });
 *
 * // Mały noiseScale i drobne szczegóły z 2 iteracjami wygładzania
 * generateTerrain({ scale: 0.02, smoothingIterations: 3 });
 */

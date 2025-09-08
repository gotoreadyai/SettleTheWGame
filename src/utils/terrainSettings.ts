// src/utils/terrainSettings.ts - Zaktualizowana wersja z wysokościami
export const TERRAIN_TILE_SIZE = 64;
export const TILE_SIZE = 64; 
export const TILE_MARGIN = 1; // Zwiększ margin żeby lepiej widać efekt wysokości
export const MAP_HEIGHT = 22;
export const MAP_WIDTH = 26;

// Wysokości terenów (w pikselach)
export const TERRAIN_HEIGHTS = {
  water: 0,      // Poziom morza
  desert: 4,     // Nisko nad poziomem morza
  grass: 8,      // Standardowa wysokość
  hill: 12,      // Wzgórza
  mountain: 16   // Najwyższe góry
} as const;

// Kolory cieni dla efektu głębi
export const TERRAIN_SHADOW_COLORS = {
  water: 'rgba(30, 64, 175, 0.7)',      
  desert: 'rgba(202, 138, 4, 0.7)',     
  grass: 'rgb(36 73 22)',      
  hill: 'rgba(161, 98, 7, 0.7)',        
  mountain: 'rgba(75, 85, 99, 0.7)'    
} as const;

export const TERRAIN_BACKUP_COLORS = {
  water: 'rgba(30, 64, 175, 0.9)',      
  desert: 'rgba(202, 138, 4, 0.9)',     
  grass: 'rgb(50 95 35)',      
  hill: 'rgba(161, 98, 7, 0.5)',        
  mountain: 'rgba(75, 85, 99, 0.5)'    
} as const;

// Konfiguracja tilesetów - każdy typ terenu ma 3 warianty
export const TERRAIN_TILESET_CONFIG = {
  water: { row: 0, variants: 3 },   
  grass: { row: 1, variants: 3 },  
  desert: { row: 2, variants: 3 }, 
  hill: { row: 3, variants: 3 },   
  mountain: { row: 4, variants: 3 } 
};
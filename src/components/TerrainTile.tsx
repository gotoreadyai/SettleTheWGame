// src/components/TerrainTile.tsx - Kompletna wersja z efektem wysokości
import React from 'react';
import { TerrainTile as TerrainTileType, getTilePosition } from '../utils/terrainGenerator';
import { TERRAIN_TILE_SIZE, TERRAIN_HEIGHTS, TERRAIN_SHADOW_COLORS, TERRAIN_BACKUP_COLORS } from '../utils/terrainSettings';


interface TerrainTileProps {
  terrainTile: TerrainTileType;
  x: number;
  y: number;
}

const TerrainTile: React.FC<TerrainTileProps> = ({ terrainTile, x, y }) => {
  const tilePosition = getTilePosition(terrainTile);
  const height = TERRAIN_HEIGHTS[terrainTile.type];
  const shadowColor = TERRAIN_SHADOW_COLORS[terrainTile.type];
  
  return (
    <div className="relative w-full h-full">
      {/* Główny kafel terenu */}
      <div
        className="absolute inset-0 rounded-sm"
        style={{
          backgroundColor: TERRAIN_BACKUP_COLORS[terrainTile.type],
          backgroundImage: 'url(/terrainTiles.gif)',
          backgroundPosition: `-${tilePosition.x}px -${tilePosition.y}px`,
          backgroundSize: `${TERRAIN_TILE_SIZE * 3}px auto`,
          backgroundRepeat: 'no-repeat',
          transform: `translateY(-${height}px)`,
          zIndex: 2,
          boxShadow: height > 0 ? `0 ${height}px ${height * 2}px rgba(0,0,0,0.1)` : 'none'
        }}
      />
      
      {/* Przednia ścianka (dolna krawędź) */}
      {height > 0 && (
        <div
          className="absolute rounded-b-sm"
          style={{
            top: '100%',
            left: '0',
            right: '0',
            height: `${height}px`,
            backgroundColor: shadowColor,
            zIndex: 1,
            transform: `translateY(-${height}px)`
          }}
        />
      )}
      
      {/* Prawa ścianka */}
      {height > 0 && (
        <div
          className="absolute rounded-r-sm"
          style={{
            top: `${-height}px`,
            left: '100%',
            width: '1px',
            height: `${64 + height}px`, // Wysokość kafla + wysokość terenu
            backgroundColor: shadowColor,
            opacity: 0.7, // Nieco ciemniejsza niż przednia ścianka
            zIndex: 1
          }}
        />
      )}
      
      {/* Dodatkowy highlight dla efektu 3D */}
      {height > 0 && (
        <div
          className="absolute inset-0 rounded-sm pointer-events-none"
          style={{
            background: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)`,
            transform: `translateY(-${height}px)`,
            zIndex: 3
          }}
        />
      )}
    </div>
  );
};

export default TerrainTile;
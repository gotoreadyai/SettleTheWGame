// src/components/Sidebar.tsx
import React from "react";
import { SidebarProps, ResourceSlot, Unit } from "../types/game";

const iconMap: Record<string, string> = {
  WOOD: "🪵",
  STONE: "🪨",
  FOOD: "🍎",
  GOODS: "📦",
  METAL: "🔧",
  GRAIN: "🌾",
  COTTON: "🧶",
  SUGAR: "🍬",
  TOBACCO: "🚬",
};

const Sidebar: React.FC<SidebarProps> = ({
  turn,
  units,
  selectedUnit,
  setSelectedUnit,
  buildMode,
  setBuildMode,
  BUILDINGS,
  PROFESSIONS,
  BUILD_PERMISSIONS,
  MAP_WIDTH,
  MAP_HEIGHT,
  terrain,
  fogOfWar,
  canBuild,
}) => {
  // Statystyki eksploracji
  const totalTiles = MAP_WIDTH * MAP_HEIGHT;
  const exploredTiles = Object.values(fogOfWar).filter(Boolean).length;
  const explorationPercentage = Math.round((exploredTiles / totalTiles) * 100);

  // Wybrana jednostka i kafelek pod nią
  const selUnit: Unit | undefined = units.find((u) => u.id === selectedUnit);
  const tileKey = selUnit ? `${selUnit.x}-${selUnit.y}` : null;
  const tile = tileKey ? terrain[tileKey] : null;

  // Pomoc: renderujesz slot zasobu (magazyn lub kafelek)
  const renderSlots = (
    slots: number,
    contents: ResourceSlot[] | undefined
  ) => (
    <div className="flex gap-1">
      {Array.from({ length: slots }).map((_, i) => {
        const slot = contents && contents[i];
        return (
          <div
            key={i}
            className="w-12 h-12 bg-gray-600 flex items-center justify-center rounded-sm relative"
            title={slot ? `${slot.type} x${slot.amount}` : "pusty slot"}
          >
            {slot && (
              <>
                <span className="text-sm">{iconMap[slot.type]}</span>
                {slot.amount > 1 && (
                  <span className="absolute bottom-0 right-0 text-xs">
                    {slot.amount}
                  </span>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="w-72 bg-gray-800 p-4 overflow-y-auto">
      {/* Eksploracja */}
      <div className="mb-6">
        <h3 className="font-semibold mb-1 text-green-300">Eksploracja</h3>
        <div className="text-sm">
          Odkryte: {exploredTiles}/{totalTiles} ({explorationPercentage}%)
        </div>
        <div className="w-full bg-gray-600 rounded-full h-2 mt-1">
          <div
            className="bg-green-500 h-2 rounded-full"
            style={{ width: `${explorationPercentage}%` }}
          />
        </div>
      </div>

      {/* Lista jednostek */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Jednostki</h3>
        {units.map((u) => (
          <div
            key={u.id}
            className={`p-2 flex items-center justify-between cursor-pointer rounded mb-2 text-sm ${
              selectedUnit === u.id ? "bg-blue-600" : "bg-gray-700"
            }`}
            onClick={() => setSelectedUnit(u.id)}
          >
            <div className="flex items-center gap-2">
              <span>{PROFESSIONS[u.profession].icon}</span>
              <span>{PROFESSIONS[u.profession].name}</span>
            </div>
            <div>({u.x}, {u.y})</div>
          </div>
        ))}
      </div>

      {/* Szczegóły wybranej jednostki */}
      {selUnit && (
        <div className="p-4 bg-gray-700 rounded">
          <h3 className="font-semibold mb-2 text-blue-300">
            Szczegóły jednostki
          </h3>
          <div className="text-sm space-y-1">
            <div>
              <strong>Profesja:</strong>{" "}
              {PROFESSIONS[selUnit.profession].name}
            </div>
            <div>
              <strong>Pozycja:</strong> ({selUnit.x}, {selUnit.y})
            </div>
            <div>
              <strong>Zasięg widzenia:</strong>{" "}
              {PROFESSIONS[selUnit.profession].visionRange} pól
            </div>
            <div>
              <strong>Dozwolone tereny:</strong>{" "}
              {PROFESSIONS[selUnit.profession].allowedTerrain.join(", ")}
            </div>
          </div>

          {/* Zasoby terenu */}
          {tile && (
            <div className="mt-4">
              <h4 className="font-semibold mb-1 text-green-300">
                Zasoby terenu
              </h4>
              {renderSlots(tile.resourceSlots, tile.resources)}
            </div>
          )}

          {/* Magazyn jednostki */}
          <div className="mt-4">
            <h4 className="font-semibold mb-1 text-yellow-300">
              Magazyn jednostki
            </h4>
            {renderSlots(selUnit.inventorySlots, selUnit.inventory)}
          </div>

          {/* Opcje budowy */}
          <div className="mt-4">
            <h4 className="font-semibold mb-2 text-yellow-300">Buduj</h4>
            <div className="grid grid-cols-2 gap-2">
              {BUILD_PERMISSIONS[selUnit.profession].map((type) => (
                <div
                  key={type}
                  className={`p-2 rounded flex flex-col items-center cursor-pointer ${
                    canBuild(type, selUnit.x, selUnit.y)
                      ? "bg-gray-600 hover:bg-gray-500"
                      : "bg-gray-800 opacity-50 cursor-not-allowed"
                  }`}
                  onClick={() =>
                    canBuild(type, selUnit.x, selUnit.y) &&
                    setBuildMode(type)
                  }
                >
                  <img
                    src={`/buildings/${type.toLowerCase()}.png`}
                    alt={BUILDINGS[type].name}
                    className="w-24 h-24 mb-1 object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                      const parent = e.currentTarget.parentElement!;
                      const iconEl = document.createElement("div");
                      iconEl.textContent = BUILDINGS[type].icon;
                      iconEl.className = "text-2xl mb-1";
                      parent.insertBefore(iconEl, e.currentTarget);
                    }}
                  />
                  <div className="text-xs text-center">
                    {BUILDINGS[type].name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;

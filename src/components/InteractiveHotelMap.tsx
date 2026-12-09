import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

const LANDMARKS = [
  {
    id: 'pavilion',
    name: 'Main Sanctuary Pavilion & Check-In',
    x: 48,
    y: 46,
    note: 'Valet arrival courtyard, reception lounge, and Canopy Tasting Kitchen.',
  },
  {
    id: 'spa',
    name: 'Botanical Thermal Spa',
    x: 31,
    y: 58,
    note: 'Cedar saunas, mineral plunge pools, and private treatment suites.',
  },
  {
    id: 'pool',
    name: 'Reflecting Infinity Pool',
    x: 64,
    y: 55,
    note: 'Heated 28m limestone pool overlooking the Napa valley ridge.',
  },
  {
    id: 'suites',
    name: 'Ridge & Presidential Pavilions',
    x: 72,
    y: 30,
    note: 'Secluded upper-ridge suites with private forest terraces.',
  },
  {
    id: 'trail',
    name: 'Heritage Redwood Trailhead',
    x: 20,
    y: 32,
    note: 'Private 3.2 km morning botanical walking loop.',
  },
];

export const InteractiveHotelMap: React.FC = () => {
  const [selectedId, setSelectedId] = useState(LANDMARKS[0].id);
  const active = LANDMARKS.find((l) => l.id === selectedId) ?? LANDMARKS[0];

  return (
    <div className="bg-white rounded-xl border border-[#E6E1D6] overflow-hidden">
      <div className="relative h-72 sm:h-80 bg-[#E9E6DA] overflow-hidden">
        {/* Topographic Architectural Estate SVG */}
        <svg
          viewBox="0 0 800 400"
          className="w-full h-full object-cover"
          aria-label="Architectural map of LIME HOTEL estate grounds"
        >
          <rect width="800" height="400" fill="#EAE6D8" />
          {/* Topographic contour lines */}
          <path
            d="M-40 120 Q 180 60 390 130 T 840 90"
            fill="none"
            stroke="#D6D0BE"
            strokeWidth="1.5"
          />
          <path
            d="M-40 190 Q 220 140 440 200 T 840 175"
            fill="none"
            stroke="#D6D0BE"
            strokeWidth="1.5"
          />
          <path
            d="M-40 270 Q 240 230 480 280 T 840 265"
            fill="none"
            stroke="#D6D0BE"
            strokeWidth="1.5"
          />
          {/* Estate Road */}
          <path
            d="M 0 360 C 180 310, 260 220, 384 184 C 490 155, 590 130, 740 80"
            fill="none"
            stroke="#FAF8F4"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Forest Canopy Zone */}
          <circle cx="150" cy="110" r="56" fill="#143024" fillOpacity="0.1" />
          <circle cx="620" cy="95" r="70" fill="#143024" fillOpacity="0.1" />
          <rect
            x="480"
            y="205"
            width="90"
            height="34"
            rx="4"
            fill="#143024"
            fillOpacity="0.14"
          />
        </svg>

        {/* Interactive Landmark Pins */}
        {LANDMARKS.map((landmark) => {
          const isSelected = landmark.id === selectedId;
          return (
            <button
              key={landmark.id}
              type="button"
              onClick={() => setSelectedId(landmark.id)}
              style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }}
              aria-label={`Inspect estate landmark: ${landmark.name}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#143024] text-[#FAF8F4] shadow-md scale-105 z-10'
                  : 'bg-white/95 text-[#143024] border border-[#D4CEC0] hover:bg-[#143024] hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#8EC43B] shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">{landmark.name.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      <div className="p-5 border-t border-[#E6E1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6C9B23]">
            Estate Landmark
          </p>
          <h3 className="font-serif text-xl font-semibold text-[#143024]">{active.name}</h3>
          <p className="text-sm text-[#4B524E]">{active.note}</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#5A605C] shrink-0">
          <Navigation className="w-3.5 h-3.5 text-[#143024]" />
          <span>38.5052° N, 122.4703° W</span>
        </div>
      </div>
    </div>
  );
};

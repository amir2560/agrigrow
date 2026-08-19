'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import { SOIL_GUIDE } from '@/lib/utils';
import { ChevronDown, ChevronUp, Droplets, DropletOff, Beaker, Sprout, Wrench } from 'lucide-react';

function SoilCard({ soil }: { soil: typeof SOIL_GUIDE[number] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-dark">{soil.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{soil.description}</p>
          </div>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 ml-3" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 ml-3" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-5 border-t border-gray-100 pt-4">
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Properties</h4>
            <p className="text-sm text-gray-700">{soil.properties}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Water Retention</span>
              </div>
              <p className="text-sm text-gray-700">{soil.waterRetention}</p>
            </div>

            <div className="bg-cyan-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <DropletOff className="w-4 h-4 text-cyan-500" />
                <span className="text-xs font-semibold text-cyan-600 uppercase tracking-wider">Drainage</span>
              </div>
              <p className="text-sm text-gray-700">{soil.drainage}</p>
            </div>

            <div className="bg-amber-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Beaker className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Nutrients</span>
              </div>
              <p className="text-sm text-gray-700">{soil.nutrients}</p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wrench className="w-4 h-4 text-green-500" />
                <span className="text-xs font-semibold text-green-600 uppercase tracking-wider">Improvements</span>
              </div>
              <p className="text-sm text-gray-700">{soil.improvements}</p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5" />
              Suitable Crops
            </h4>
            <div className="flex flex-wrap gap-2">
              {soil.suitableCrops.map((crop) => (
                <span
                  key={crop}
                  className="px-3 py-1 bg-primary-50 text-primary-700 text-sm font-medium rounded-full"
                >
                  {crop}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SoilGuidePage() {
  const [search, setSearch] = useState('');

  const filtered = SOIL_GUIDE.filter((soil) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      soil.name.toLowerCase().includes(q) ||
      soil.description.toLowerCase().includes(q) ||
      soil.properties.toLowerCase().includes(q) ||
      soil.suitableCrops.some((c) => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="page-title">Soil Type Guide</h1>
          <p className="text-gray-600">
            Learn about different soil types, their properties, suitable crops, and how to improve them.
          </p>
        </div>

        <div className="max-w-md mb-6">
          <input
            type="text"
            placeholder="Search soil types or crops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="space-y-4">
          {filtered.map((soil) => (
            <SoilCard key={soil.name} soil={soil} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Beaker className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No soil types match your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

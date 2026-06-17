import React, { useState } from 'react';
import { FlightData, formatFlightTime } from '../utils/flightParser';
import { PlaneIcon, CalendarIcon, ChevronRightIcon } from './Icons';

interface FlightCardProps {
  flights: FlightData[];
  onSelectFlight: (flight: FlightData) => void;
}

const FlightCard: React.FC<FlightCardProps> = ({ flights, onSelectFlight }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (flight: FlightData) => {
    setSelectedId(flight.flightNumber);
    onSelectFlight(flight);
  };

  return (
    <div className="mt-4 w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-300">Available Schedules</h3>
          <span className="px-2 py-0.5 text-xs font-medium bg-cyan-400/20 text-cyan-400 rounded-full">
            {flights.length} {flights.length === 1 ? 'option' : 'options'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {flights.map((flight, index) => (
          <div
            key={`${flight.flightNumber}-${index}`}
            className={`group relative bg-slate-800/50 backdrop-blur-sm rounded-xl border transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 ${
              selectedId === flight.flightNumber
                ? 'border-cyan-400/50 shadow-lg shadow-cyan-500/20'
                : 'border-white/10 hover:border-cyan-400/30'
            }`}
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-white/5">
                    <PlaneIcon className="w-5 h-5 text-cyan-400 rotate-45" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{flight.airline}</p>
                    <p className="text-xs text-slate-500 font-mono">{flight.flightNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 bg-slate-700/50 rounded-lg">
                  <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-300 font-medium">{flight.daysOfWeek}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 text-center">
                  <p className="text-2xl font-bold text-white font-mono tracking-tight">
                    {formatFlightTime(flight.scheduledDepartureTime)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{flight.origin}</p>
                </div>

                <div className="flex-1 relative">
                  <div className="flex items-center justify-center">
                    <div className="flex-1 h-px bg-gradient-to-r from-slate-600 via-cyan-500/50 to-slate-600" />
                    <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-800 p-1.5 rounded-full border border-cyan-400/30">
                      <svg className="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                      </svg>
                    </div>
                    <div className="flex-1 h-px bg-gradient-to-r from-slate-600 via-cyan-500/50 to-slate-600" />
                  </div>
                </div>

                <div className="flex-1 text-center">
                  <p className="text-2xl font-bold text-white font-mono tracking-tight">
                    {formatFlightTime(flight.scheduledArrivalTime)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{flight.destination}</p>
                </div>
              </div>

              <button
                onClick={() => handleSelect(flight)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                  selectedId === flight.flightNumber
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white group-hover:bg-gradient-to-r group-hover:from-cyan-500/90 group-hover:to-blue-500/90 group-hover:text-white group-hover:shadow-lg group-hover:shadow-cyan-500/25'
                }`}
              >
                <span>{selectedId === flight.flightNumber ? 'Selected' : 'Select Flight'}</span>
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlightCard;

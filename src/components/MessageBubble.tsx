import { FlightData, formatFlightTime } from '../utils/flightParser';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  parsedData?: {
    text: string;
    flights: FlightData[] | null;
  };
  flights?: FlightData[];
}

interface MessageBubbleProps {
  message: Message;
  onSelectFlight: (flight: FlightData) => void;
}

const FlightCard = ({ flight, onSelect }: { flight: FlightData; onSelect: (flight: FlightData) => void }) => {
  const departure = formatFlightTime(flight.scheduledDepartureTime);
  const arrival = formatFlightTime(flight.scheduledArrivalTime);

  return (
    <div
      onClick={() => onSelect(flight)}
      className="bg-slate-700/30 border border-slate-600/50 rounded-xl p-4 hover:border-cyan-500/50 hover:bg-slate-700/50 cursor-pointer transition-all duration-200 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
            {flight.airline} {flight.flightNumber}
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            {flight.origin} → {flight.destination}
          </p>
        </div>
        <div className="bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded text-xs font-medium border border-cyan-500/20">
          Select
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 items-center mb-3">
        <div>
          <p className="text-slate-500 text-xs mb-1">Departure</p>
          <p className="text-white font-mono font-semibold text-sm">{departure}</p>
        </div>
        <div className="flex justify-center">
          <div className="h-0.5 w-full bg-gradient-to-r from-slate-600 via-cyan-500/50 to-slate-600" />
        </div>
        <div className="text-right">
          <p className="text-slate-500 text-xs mb-1">Arrival</p>
          <p className="text-white font-mono font-semibold text-sm">{arrival}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-600/30">
        <p className="text-xs text-slate-400">
          <span className="text-slate-300 font-medium">Days:</span> {flight.daysOfWeek}
        </p>
      </div>
    </div>
  );
};

export default function MessageBubble({ message, onSelectFlight }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const parsedData = message.parsedData || { text: message.content, flights: null };
  const displayText = parsedData.text || message.content;
  const flights = parsedData.flights || message.flights;

  return (
    <div className={`flex gap-3 mb-4 animate-fadeIn ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-2xl ${
          isUser
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-3'
            : 'bg-slate-800/50 text-slate-100 rounded-2xl rounded-tl-none px-4 py-3'
        }`}
      >
        {/* Display text content */}
        {displayText && (
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{displayText}</p>
        )}

        {/* Display flight cards */}
        {flights && flights.length > 0 && (
          <div className={`${displayText ? 'mt-4' : ''}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Found {flights.length} flight{flights.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="space-y-2 mt-3">
              {flights.map((flight, idx) => (
                <FlightCard
                  key={`${flight.airline}-${flight.flightNumber}-${idx}`}
                  flight={flight}
                  onSelect={onSelectFlight}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// import React from 'react';
// import { parseFlightMessage, FlightData } from '../utils/flightParser';
// import FlightCard from './FlightCard';
// import { SparkleIcon } from './Icons';

// interface MessageBubbleProps {
//   message: {
//     id: string;
//     role: 'user' | 'assistant';
//     content: string;
//   };
//   onSelectFlight: (flight: FlightData) => void;
// }

// const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onSelectFlight }) => {
//   const isUser = message.role === 'user';

//   if (isUser) {
//     return (
//       <div className="flex justify-end mb-4">
//         <div className="max-w-[85%] md:max-w-[70%] bg-gradient-to-br from-cyan-500 to-blue-600 text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg shadow-cyan-500/20">
//           <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
//         </div>
//       </div>
//     );
//   }

//   const { text, flights } = parseFlightMessage(message.content);

//   return (
//     <div className="flex items-end gap-2 mb-4">
//       <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
//         <SparkleIcon className="w-4 h-4 text-white" />
//       </div>
//       <div className="max-w-[85%] md:max-w-[70%]">
//         <div className="bg-white/5 backdrop-blur-sm rounded-2xl rounded-bl-sm px-4 py-3 border border-white/10">
//           <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">{text}</p>
//         </div>
//         {flights && flights.length > 0 && (
//           <FlightCard flights={flights} onSelectFlight={onSelectFlight} />
//         )}
//       </div>
//     </div>
//   );
// };

// export default MessageBubble;

import { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MessageBubble from './components/MessageBubble';
import TypingIndicator from './components/TypingIndicator';
import ChatInput from './components/ChatInput';
import { MenuIcon, PlaneIcon, SparkleIcon } from './components/Icons';
import { FlightData, ParsedMessage, parseFlightMessage, formatFlightTime } from './utils/flightParser';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  parsedData?: ParsedMessage;
  flights?: FlightData[];
}

const initialMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: `Welcome to FlightAI! I'm your intelligent travel copilot, ready to help you discover and book flights effortlessly.\n\nI can help you with:\n- Finding available flights between cities\n- Checking flight schedules and timings\n- Discovering airline options\n\nTry asking: "Flights from Hyderabad to Bengaluru" or "Show me flights from Delhi to Mumbai"`,
    parsedData: {
      text: `Welcome to FlightAI! I'm your intelligent travel copilot, ready to help you discover and book flights effortlessly.\n\nI can help you with:\n- Finding available flights between cities\n- Checking flight schedules and timings\n- Discovering airline options\n\nTry asking: "Flights from Hyderabad to Bengaluru" or "Show me flights from Delhi to Mumbai"`,
      flights: null,
    },
  },
];



function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (content: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      parsedData: {
        text: content,
        flights: null,
      },
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Create placeholder for assistant response
    const assistantMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        parsedData: {
          text: '',
          flights: null,
        },
      },
    ]);

    try {
      const res = await fetch(import.meta.env.VITE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      const rawResponse = data.response;

      // Parse the response to extract flights and text
      const parsedData = parseFlightMessage(rawResponse);

      // Update the assistant message with parsed data
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: rawResponse,
                parsedData: parsedData,
                flights: parsedData.flights || undefined,
              }
            : msg
        )
      );
    } catch (err) {
      const errorContent = `Sorry, I couldn't reach the server. Please make sure the backend is running at \`${API_URL}\`.`;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: errorContent,
                parsedData: {
                  text: errorContent,
                  flights: null,
                },
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages(initialMessages);
    setSidebarOpen(false);
  };

  const handleSelectFlight = (flight: FlightData) => {
    setSelectedFlight(flight);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-cyan-500/5 to-transparent rounded-full" />
      </div>

      <div className="relative flex h-screen">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNewChat={handleNewChat}
        />

        {/* Main content */}
        <main className="flex-1 flex flex-col min-h-screen md:ml-0">
          {/* Header */}
          <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-white/5">
            <div className="flex items-center justify-between px-3 md:px-6 py-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <MenuIcon className="w-6 h-6 text-slate-400" />
              </button>

              <div className="hidden md:flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                  <PlaneIcon className="w-5 h-5 text-white" />
                </div>
                <span className="font-semibold text-white">FlightAI</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-medium text-emerald-400">Online</span>
                </div>
              </div>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto pb-48">
            <div className="max-w-3xl mx-auto px-3 md:px-6 py-6">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onSelectFlight={handleSelectFlight}
                />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </main>
      </div>

      {/* Modal */}
      {showModal && selectedFlight && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-slate-800 rounded-2xl border border-white/10 shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                <SparkleIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Flight Selected</h2>
                <p className="text-sm text-slate-400">Ready to proceed?</p>
              </div>
            </div>

            <div className="bg-slate-700/50 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xl font-bold text-white">{selectedFlight.airline}</p>
                  <p className="text-sm text-slate-400 font-mono">{selectedFlight.flightNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-sm">Operates</p>
                  <p className="text-sm text-cyan-400">{selectedFlight.daysOfWeek}</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-center">
                <div>
                  <p className="text-2xl font-bold text-white">
                    {formatFlightTime(selectedFlight.scheduledDepartureTime)}
                  </p>
                  <p className="text-xs text-slate-400">{selectedFlight.origin}</p>
                </div>
                <div className="flex-1 px-4">
                  <div className="h-px bg-gradient-to-r from-slate-600 via-cyan-500 to-slate-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {formatFlightTime(selectedFlight.scheduledArrivalTime)}
                  </p>
                  <p className="text-xs text-slate-400">{selectedFlight.destination}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-700/50 text-slate-300 font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
// import { useState, useRef, useEffect } from 'react';
// import Sidebar from './components/Sidebar';
// import MessageBubble from './components/MessageBubble';
// import TypingIndicator from './components/TypingIndicator';
// import ChatInput from './components/ChatInput';
// import { MenuIcon, PlaneIcon, SparkleIcon } from './components/Icons';
// import { FlightData } from './utils/flightParser';

// interface Message {
//   id: string;
//   role: 'user' | 'assistant';
//   content: string;
// }

// const initialMessages: Message[] = [
//   {
//     id: '1',
//     role: 'assistant',
//     content: `Welcome to FlightAI! I'm your intelligent travel copilot, ready to help you discover and book flights effortlessly.\n\nI can help you with:\n- Finding available flights between cities\n- Checking flight schedules and timings\n- Discovering airline options\n\nTry asking: "Flights from Hyderabad to Bengaluru" or "Show me flights from Delhi to Mumbai"`,
//   },
// ];

// const API_URL = 'http://127.0.0.1:8000/chat';

// function App() {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [messages, setMessages] = useState<Message[]>(initialMessages);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages, isLoading]);

//   const handleSendMessage = async (content: string) => {
//     const userMessage: Message = {
//       id: Date.now().toString(),
//       role: 'user',
//       content,
//     };

//     setMessages((prev) => [...prev, userMessage]);
//     setIsLoading(true);

//     try {
//       const res = await fetch(API_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ message: content }),
//       });

//       if (!res.ok) throw new Error(`Server error: ${res.status}`);

//       const data = await res.json();
//       const assistantMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         role: 'assistant',
//         content: data.response,
//       };
//       setMessages((prev) => [...prev, assistantMessage]);
//     } catch (err) {
//       const errorMessage: Message = {
//         id: (Date.now() + 1).toString(),
//         role: 'assistant',
//         content: `Sorry, I couldn't reach the server. Please make sure the backend is running at \`${API_URL}\`.`,
//       };
//       setMessages((prev) => [...prev, errorMessage]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleNewChat = () => {
//     setMessages(initialMessages);
//     setSidebarOpen(false);
//   };

//   const handleSelectFlight = (flight: FlightData) => {
//     setSelectedFlight(flight);
//     setShowModal(true);
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 relative overflow-hidden">
//       {/* Background elements */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
//         <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
//         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-cyan-500/5 to-transparent rounded-full" />
//       </div>

//       <div className="relative flex h-screen">
//         <Sidebar
//           isOpen={sidebarOpen}
//           onClose={() => setSidebarOpen(false)}
//           onNewChat={handleNewChat}
//         />

//         {/* Main content */}
//         <main className="flex-1 flex flex-col min-h-screen md:ml-0">
//           {/* Header */}
//           <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-white/5">
//             <div className="flex items-center justify-between px-3 md:px-6 py-3">
//               <button
//                 onClick={() => setSidebarOpen(true)}
//                 className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-colors"
//               >
//                 <MenuIcon className="w-6 h-6 text-slate-400" />
//               </button>

//               <div className="hidden md:flex items-center gap-2">
//                 <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
//                   <PlaneIcon className="w-5 h-5 text-white" />
//                 </div>
//                 <span className="font-semibold text-white">FlightAI</span>
//               </div>

//               <div className="flex items-center gap-2">
//                 <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
//                   <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
//                   <span className="text-xs font-medium text-emerald-400">Online</span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           {/* Messages */}
//           <div className="flex-1 overflow-y-auto pb-48">
//             <div className="max-w-3xl mx-auto px-3 md:px-6 py-6">
//               {messages.map((message) => (
//                 <MessageBubble
//                   key={message.id}
//                   message={message}
//                   onSelectFlight={handleSelectFlight}
//                 />
//               ))}
//               {isLoading && <TypingIndicator />}
//               <div ref={messagesEndRef} />
//             </div>
//           </div>

//           <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
//         </main>
//       </div>

//       {/* Modal */}
//       {showModal && selectedFlight && (
//         <div
//           className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
//           onClick={() => setShowModal(false)}
//         >
//           <div
//             className="bg-slate-800 rounded-2xl border border-white/10 shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-center gap-3 mb-4">
//               <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
//                 <SparkleIcon className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <h2 className="text-lg font-semibold text-white">Flight Selected</h2>
//                 <p className="text-sm text-slate-400">Ready to proceed?</p>
//               </div>
//             </div>

//             <div className="bg-slate-700/50 rounded-xl p-4 mb-4">
//               <div className="flex items-center justify-between mb-3">
//                 <div>
//                   <p className="text-xl font-bold text-white">{selectedFlight.airline}</p>
//                   <p className="text-sm text-slate-400 font-mono">{selectedFlight.flightNumber}</p>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-slate-400 text-sm">Operates</p>
//                   <p className="text-sm text-cyan-400">{selectedFlight.daysOfWeek}</p>
//                 </div>
//               </div>
//               <div className="flex items-center justify-between text-center">
//                 <div>
//                   <p className="text-2xl font-bold text-white">{selectedFlight.scheduledDepartureTime || '--:--'}</p>
//                   <p className="text-xs text-slate-400">{selectedFlight.origin}</p>
//                 </div>
//                 <div className="flex-1 px-4">
//                   <div className="h-px bg-gradient-to-r from-slate-600 via-cyan-500 to-slate-600" />
//                 </div>
//                 <div>
//                   <p className="text-2xl font-bold text-white">{selectedFlight.scheduledArrivalTime || '--:--'}</p>
//                   <p className="text-xs text-slate-400">{selectedFlight.destination}</p>
//                 </div>
//               </div>
//             </div>

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowModal(false)}
//                 className="flex-1 py-2.5 rounded-xl bg-slate-700/50 text-slate-300 font-medium hover:bg-slate-700 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => {
//                   setShowModal(false);
//                 }}
//                 className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
//               >
//                 Confirm Booking
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;

export interface FlightData {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  daysOfWeek: string;
  scheduledDepartureTime: string;
  scheduledArrivalTime: string;
}

export interface ParsedMessage {
  text: string;
  flights: FlightData[] | null;
}

/**
 * Parses a raw message response to extract flight data and text
 * Looks for [FLIGHT_LIST]...[/FLIGHT_LIST] markers containing JSON array
 */
export function parseFlightMessage(rawMessage: string): ParsedMessage {
  const flightListRegex = /\[FLIGHT_LIST\]([\s\S]*?)\[\/FLIGHT_LIST\]/;
  const match = rawMessage.match(flightListRegex);

  if (!match) {
    return { text: rawMessage, flights: null };
  }

  const flightJsonString = match[1].trim();
  let flights: FlightData[] = [];

  try {
    flights = JSON.parse(flightJsonString);
  } catch (e) {
    console.error('Failed to parse flight data:', e);
  }

  const textWithoutFlights = rawMessage
    .replace(flightListRegex, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { text: textWithoutFlights, flights };
}

/**
 * Formats flight time for display
 * Converts "NA" or invalid times to "--:--"
 */
export function formatFlightTime(time: string): string {
  if (!time || time === 'NA' || time === 'null') {
    return '--:--';
  }
  return time;
}

/**
 * Validates if a flight data object has required fields
 */
export function isValidFlight(flight: any): flight is FlightData {
  return (
    typeof flight === 'object' &&
    'airline' in flight &&
    'flightNumber' in flight &&
    'origin' in flight &&
    'destination' in flight &&
    'daysOfWeek' in flight &&
    'scheduledDepartureTime' in flight &&
    'scheduledArrivalTime' in flight
  );
}

/**
 * Filters out invalid flights from parsed data
 */
export function filterValidFlights(flights: any[]): FlightData[] {
  return flights.filter(isValidFlight);
}

/**
 * Sanitizes flight data to ensure consistency
 */
export function sanitizeFlightData(flight: FlightData): FlightData {
  return {
    ...flight,
    scheduledDepartureTime: formatFlightTime(flight.scheduledDepartureTime),
    scheduledArrivalTime: formatFlightTime(flight.scheduledArrivalTime),
  };
}

// export interface FlightData {
//   airline: string;
//   flightNumber: string;
//   origin: string;
//   destination: string;
//   daysOfWeek: string;
//   scheduledDepartureTime: string;
//   scheduledArrivalTime: string;
// }

// export interface ParsedMessage {
//   text: string;
//   flights: FlightData[] | null;
// }

// export function parseFlightMessage(rawMessage: string): ParsedMessage {
//   const flightListRegex = /\[FLIGHT_LIST\]([\s\S]*?)\[\/FLIGHT_LIST\]/;
//   const match = rawMessage.match(flightListRegex);

//   if (!match) {
//     return { text: rawMessage, flights: null };
//   }

//   const flightJsonString = match[1].trim();
//   let flights: FlightData[] = [];

//   try {
//     flights = JSON.parse(flightJsonString);
//   } catch (e) {
//     console.error('Failed to parse flight data:', e);
//   }

//   const textWithoutFlights = rawMessage
//     .replace(flightListRegex, '')
//     .replace(/\n{3,}/g, '\n\n')
//     .trim();

//   return { text: textWithoutFlights, flights };
// }

// export function formatFlightTime(time: string): string {
//   if (!time || time === 'NA' || time === 'null') {
//     return '--:--';
//   }
//   return time;
// }

/**
 * Autonomous AI Campus Shuttle Concierge Agent.
 * Responds to student queries regarding shuttle schedules, seat availability, and campus routes.
 */
export async function queryShuttleAgent(userPrompt) {
  const promptLower = userPrompt.toLowerCase().trim();

  if (promptLower.includes('tt') || promptLower.includes('technology tower')) {
    return "🚌 AI Shuttle Agent: Shuttle Route #4 (Main Gate ➔ TT Tower) runs every 10 minutes. Next departure: 5:15 PM with 12 available seats.";
  } else if (promptLower.includes('sjt') || promptLower.includes('silver')) {
    return "🚌 AI Shuttle Agent: Express Shuttle #2 (SJT ➔ Anna Auditorium) is arriving in 4 minutes at SJT Stop 1.";
  } else if (promptLower.includes('seat') || promptLower.includes('available')) {
    return "🚌 AI Shuttle Agent: Live Fleet Status — 3 EV Shuttles active. Average seat occupancy is 65%. Booking recommended for 5:30 PM peak rush.";
  }

  return `🤖 AI Shuttle Agent: I can assist with campus shuttle schedules, route maps, and seat availability. Try asking: "Next shuttle to TT tower" or "Seats on SJT route".`;
}

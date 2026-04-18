import type { ProProfile } from "@/types";

export const seedPros: ProProfile[] = [
  {
    id: "seed-ana",
    displayName: "Quiet Carry",
    handle: "@quietcarry",
    role: "Support",
    rank: "Top 500",
    region: "NA East",
    ratePerHourUsd: 45,
    bio: "Shotcalling-first support duo sessions. We review your comms, positioning, and tempo.",
    tags: ["Ana", "Baptiste", "Comms"],
  },
  {
    id: "seed-tracer",
    displayName: "Pulse Academy",
    handle: "@pulseacademy",
    role: "DPS",
    rank: "Grandmaster",
    region: "EU West",
    ratePerHourUsd: 38,
    bio: "Mechanics labs and duel drills. Aim routines included for the week after each session.",
    tags: ["Tracer", "Sojourn", "Aim"],
  },
  {
    id: "seed-tank",
    displayName: "Frontline Forge",
    handle: "@frontlineforge",
    role: "Tank",
    rank: "Champion",
    region: "NA West",
    ratePerHourUsd: 52,
    bio: "Space creation and peel timing. VOD review with timeline notes you can keep.",
    tags: ["Winston", "D.Va", "Macro"],
  },
];

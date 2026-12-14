import { db } from "../../config/db.ts";


// Coach class type
export type CoachType = "AC" | "Non-AC" | "Shovon";

// Seat position type
export type SeatPositionType = "window" | "aisle" | "middle";

// Seat object
export interface Seat {
  seatNo: string;
  type: SeatPositionType;
}

// Coach object
export interface Coach {
  coachId: string;
  type: CoachType;
  seats: Seat[];
}

// Train database document
export interface Train {
  _id: string;
  trainNumber: string;
  name: string;
  operatorId: string;
  coachLayout: Coach[];
  createdAt: string;
}

export const trainCollection = db.collection<Train>('trains')
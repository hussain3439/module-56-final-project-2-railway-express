import { db } from "../../config/db.ts"

// Database-এ train document যেভাবে সেভ হবে
export interface TrainDoc {
  // ফর্ম থেকে আসে
  name: string
  trainNumber: string
  origin: string
  destination: string
  departureTime: string // "22:30" (Asia/Dhaka সময়)
  arrivalTime: string
  arrivesNextDay: boolean
  fare: number // BDT

  // server বসায়
  capacity: number
  timezone: string
  operatorId: string // কে বানিয়েছে
  createdAt: Date // কখন বানিয়েছে
  updatedAt: Date
}

export const trainCollection = db.collection<TrainDoc>("trains")


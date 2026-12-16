// ফর্ম থেকে server-এ যা পাঠানো হবে
export type CreateTrainInput = {
  name: string
  trainNumber: string
  origin: string
  destination: string
  departureTime: string // "22:30"
  arrivalTime: string
  arrivesNextDay: boolean
  fare: number
}

// database থেকে যা ফেরত আসবে (ফর্মের data + server যা বসায়)
export type Train = CreateTrainInput & {
  _id: string
  capacity: number
  timezone: string
  operatorId: string // কে বানিয়েছে
  createdAt: string // কখন বানিয়েছে
  updatedAt: string
}
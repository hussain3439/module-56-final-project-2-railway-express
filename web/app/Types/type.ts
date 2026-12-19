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

// বুকিং ডাটার টাইপ
export type BookingStatus = "unpaid" | "paid" | "cancelled"

export type PassengerDetail = {
  fullName: string
  age: string
  gender: "male" | "female" | "other"
  idType?: "nid" | "passport" | "birth-certificate"
  idNumber?: string
}

export type BookingInput = {
  trainId: string
  trainNumber: string
  trainName: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: number
  date: string
  passengers: number
  seatPreference: "window" | "aisle" | "any"
  specialRequirements: string
  contactPhone: string
  contactEmail: string
  passengerDetails: PassengerDetail[]
}

export type Booking = BookingInput & {
  _id: string
  userId: string
  status: BookingStatus
  createdAt: string
  updatedAt: string
}
"use server"

import { CreateTrainInput, Train } from "@/app/Types/type"
import { authFetch, protectMutation, requireRole } from "@/lib/actions/core/auth-fetch"


const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

// create train api
export async function createTrainAction(trainData: CreateTrainInput): Promise<Train> {
  // শুধু operator চালাতে পারবে
  // await requireRole("operator")
  
  const api = `${API_BASE}/api/v1/trains`

  const res = await protectMutation(api, "POST", trainData)

  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || error.error || "Failed to create train")
  }

  return res.json()
}

// all train list api — loads every train and applies search filters
export async function getAllTrainsAction(filters?: {origin?: string, destination?: string
}): Promise<Train[]> {
  const params = new URLSearchParams({
    origin: filters?.origin ?? "",
    destination: filters?.destination ?? "",
  })

  const res = await fetch(`${API_BASE}/api/v1/trains/all?${params}`, {
    cache: "no-store",
  })

  if (!res.ok) throw new Error("Failed to load trains")

  const json = await res.json()
  return json.data
}

// single train by id — public endpoint, no auth required
export async function getTrainByIdAction(trainId: string): Promise<Train> {
  const api = `${API_BASE}/api/v1/trains/${trainId}`

  const res = await fetch(api, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to load train")
  }

  const json = await res.json()
  return json.data
}

// only see your own operator   train list api:
export async function getTrainsAction() {
  await requireRole("operator")
  const api = `${API_BASE}/api/v1/trains`

  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error("Failed to load trains")
  }

  return res.json()
}

// delete train api:
export async function deleteTrainAction(trainId: string) {
  await requireRole("operator")
  const api = `${API_BASE}/api/v1/trains/${trainId}`

  const res = await protectMutation(api,"DELETE")

  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || "Failed to delete train")
  }

  return res.json()
}



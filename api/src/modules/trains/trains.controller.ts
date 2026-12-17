import type { Request, Response } from "express"
import trainsService from "./trains.service.ts"

// POST: নতুন train
const createTrain = async (req: Request, res: Response) => {
  const operatorId = res.locals.user?.id
  if (!operatorId) {
    res.status(401).send({ error: "Unauthorized" })
    return
  }

  const { name, trainNumber, origin, destination, departureTime, arrivalTime, arrivesNextDay, fare } =
    req.body

  try {
    const train = await trainsService.createTrain({
      name: name.trim(),
      trainNumber: trainNumber.trim().toUpperCase(),
      origin,
      destination,
      departureTime,
      arrivalTime,
      arrivesNextDay: Boolean(arrivesNextDay),
      fare,
      operatorId,
    })
    res.status(201).send({ success: true, data: train })
  } catch (err) {
    res.status(500).send({ error: "Failed to create train" })
  }
}

// GET: একটা train by id (public)
const getTrainByIdPublic = async (req: Request, res: Response) => {
  try {
    const train = await trainsService.getTrainByIdPublic(String(req.params.id))
    if (!train) {
      res.status(404).send({ error: "Train not found" })
      return
    }
    res.send({ success: true, data: train })
  } catch {
    res.status(500).send({ error: "Failed to load train" })
  }
}

// GET: সবার train (login লাগবে না)
const getAllTrains = async (_req: Request, res: Response) => {
  const origin = String(_req.query.origin ?? "").trim()
  const destination = String(_req.query.destination ?? "").trim()
  try {
    const trains = await trainsService.getAllTrains(origin, destination)
    res.send({ success: true, data: trains })
  } catch {
    res.status(500).send({ error: "Failed to load trains" })
  }
}

// GET: আমার সব train
const getMyTrains = async (_req: Request, res: Response) => {
  const operatorId = res.locals.user?.id
  if (!operatorId) {
    res.status(401).send({ error: "Unauthorized" })
    return
  }

  try {
    const trains = await trainsService.getTrainsByOperator(operatorId)
    res.send({ success: true, data: trains })
  } catch {
    res.status(500).send({ error: "Failed to load trains" })
  }
}

// GET: আমার একটা train
const getMyTrain = async (req: Request, res: Response) => {
  const operatorId = res.locals.user?.id
  if (!operatorId) {
    res.status(401).send({ error: "Unauthorized" })
    return
  }

  try {
    const train = await trainsService.getTrainById(String(req.params.id), operatorId)
    if (!train) {
      res.status(404).send({ error: "Train not found" })
      return
    }
    res.send({ success: true, data: train })
  } catch {
    res.status(500).send({ error: "Failed to load train" })
  }
}

// PATCH: train বদলানো
const updateMyTrain = async (req: Request, res: Response) => {
  const operatorId = res.locals.user?.id
  if (!operatorId) {
    res.status(401).send({ error: "Unauthorized" })
    return
  }

  // req.body সরাসরি না দিয়ে শুধু অনুমোদিত field নিলাম
  const { name, trainNumber, origin, destination, departureTime, arrivalTime, arrivesNextDay, fare } =
    req.body

  if (fare !== undefined && (typeof fare !== "number" || fare <= 0)) {
    res.status(400).send({ error: "Fare must be greater than 0" })
    return
  }

  try {
    const train = await trainsService.updateTrain(String(req.params.id), operatorId, {
      name,
      trainNumber: trainNumber?.trim().toUpperCase(),
      origin,
      destination,
      departureTime,
      arrivalTime,
      arrivesNextDay,
      fare,
    })
    if (!train) {
      res.status(404).send({ error: "Train not found" })
      return
    }
    res.send({ success: true, data: train })
  } catch (err) {
    res.status(500).send({ error: "Failed to update train" })
  }
}

// DELETE: train মোছা
const deleteMyTrain = async (req: Request, res: Response) => {
  const operatorId = res.locals.user?.id
  if (!operatorId) {
    res.status(401).send({ error: "Unauthorized" })
    return
  }

  try {
    const deleted = await trainsService.deleteTrain(String(req.params.id), operatorId)
    if (!deleted) {
      res.status(404).send({ error: "Train not found" })
      return
    }
    res.send({ success: true, message: "Train deleted" })
  } catch {
    res.status(500).send({ error: "Failed to delete train" })
  }
}

export default { createTrain, getMyTrains, getMyTrain, updateMyTrain, deleteMyTrain, getAllTrains, getTrainByIdPublic, }
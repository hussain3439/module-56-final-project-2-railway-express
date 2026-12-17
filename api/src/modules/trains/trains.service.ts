import { ObjectId } from "mongodb"
import { trainCollection, type TrainDoc } from "./trains.model.ts"

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")


// CREATE
const createTrain = async (
  // TrainDoc থেকে ওই ৪টা বাদ দিয়ে বাকিগুলো (type আলাদা করে export করিনি)
  data: Omit<TrainDoc, "capacity" | "timezone" | "createdAt" | "updatedAt">
) => {
  const now = new Date()

  const doc: TrainDoc = {
    ...data,
    capacity: 100,
    timezone: "Asia/Dhaka",
    createdAt: now,
    updatedAt: now,
  }

  const result = await trainCollection.insertOne(doc)
  return { ...doc, _id: result.insertedId }
}

// GET: একটা train by id (public, কোনো operator ফিল্টার নেই)
const getTrainByIdPublic = async (id: string) => {
  if (!ObjectId.isValid(id)) return null

  return trainCollection.findOne({ _id: new ObjectId(id) }, { projection: { operatorId: 0 } })
}

// GET ALL (সব operator-এর সব train)
const getAllTrains = async (origin = "", destination = "") => {
  const query: Record<string, unknown> = {}
  if (origin) query.origin = { $regex: escapeRegex(origin), $options: "i" }
  if (destination) query.destination = { $regex: escapeRegex(destination), $options: "i" }

  return trainCollection
    .find(query, { projection: { operatorId: 0 } })
    .sort({ createdAt: -1 })
    .toArray()
}

// READ (আমার সব train)
const getTrainsByOperator = async (operatorId: string) => {
  return trainCollection.find({ operatorId }).sort({ createdAt: -1 }).toArray()
}

// READ (আমার একটা train)
const getTrainById = async (id: string, operatorId: string) => {
  // id ঠিক ফরম্যাটের না হলে null
  if (!ObjectId.isValid(id)) return null

  return trainCollection.findOne({ _id: new ObjectId(id), operatorId })
}

// UPDATE
const updateTrain = async (id: string, operatorId: string, updateData: Partial<TrainDoc>) => {
  if (!ObjectId.isValid(id)) return null

  return trainCollection.findOneAndUpdate(
    { _id: new ObjectId(id), operatorId },
    { $set: { ...updateData, updatedAt: new Date() } },
    { returnDocument: "after" }
  )
}

// DELETE
const deleteTrain = async (id: string, operatorId: string) => {
  if (!ObjectId.isValid(id)) return false

  const result = await trainCollection.deleteOne({ _id: new ObjectId(id), operatorId })
  return result.deletedCount > 0
}

export default {
  createTrain,
  getTrainsByOperator,
  getTrainById,
  getTrainByIdPublic,
  updateTrain,
  deleteTrain,
  getAllTrains,
}
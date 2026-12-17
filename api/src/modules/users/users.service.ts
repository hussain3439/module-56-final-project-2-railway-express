import { ObjectId } from "mongodb";
import { userCollection, type User } from "./users.model.ts";

type Role = "passenger" | "operator" | "admin";

const validRoles: Role[] = ["passenger", "operator", "admin"];

const loadAllUsers = async (): Promise<User[]> => {
  return userCollection.find().toArray();
}

const updateUserRole = async (id: string, role: string): Promise<User | null> => {
  // ১. সার্ভারে role যাচাই
  if (!validRoles.includes(role as Role)) {
    throw new Error("Invalid role")
  }

  // ২. ইউজার খোঁজো
  const query = { _id: new ObjectId(id) }
  const user = await userCollection.findOne(query)
  if (!user) return null

  // ৩. role বদলাও
  await userCollection.updateOne(query, { $set: { role: role as Role } })

  // ৪. নতুন role সহ ইউজার ফেরত দাও
  return { ...user, role: role as Role }
}

export default {
  loadAllUsers,
  updateUserRole
}

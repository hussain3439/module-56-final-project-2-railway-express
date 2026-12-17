import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type Role = "passenger" | "operator" | "admin";

export interface User {
  _id: ObjectId;
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export const userCollection = db.collection<User>('user')

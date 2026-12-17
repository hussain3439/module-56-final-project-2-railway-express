import type { Request, Response } from "express"
import usersService from "./users.service.ts"

const getAllUsers = async (req: Request, res: Response) => {
  const users = await usersService.loadAllUsers()
  res.send({ data: users })
}

const updateUserRole = async (req: Request, res: Response) => {
  const id = req.params.id as string
  const { role } = req.body

  // role না পাঠালে থামো
  if (!role) {
    res.status(400).send({ error: "Role is required" })
    return
  }

  try {
    const user = await usersService.updateUserRole(id, role)

    if (user) {
      res.send({ data: user })
    } else {
      res.status(404).send({ error: "User not found" })
    }
  } catch (err) {
    res.status(400).send({ error: (err as Error).message })
  }
}

export default {
  getAllUsers,
  updateUserRole
}

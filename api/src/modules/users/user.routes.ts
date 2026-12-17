import express from 'express'
import usersController from './users.controller.ts'
import { verifyToken, verifyAdmin } from '../../lib/auth-guard.ts'

export const usersRouter = express.Router()

usersRouter.get('/', verifyToken, verifyAdmin, usersController.getAllUsers)
usersRouter.patch('/:id/role', verifyToken, verifyAdmin, usersController.updateUserRole)
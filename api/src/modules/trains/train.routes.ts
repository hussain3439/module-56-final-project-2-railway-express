import express from 'express'
import trainsController from './trains.controller.ts'
import { verifyToken, verifyOperator } from '../../lib/auth-guard.ts'

export const trainsRouter = express.Router()

// POST /api/v1/trains — operator creates a new train
trainsRouter.post('/', verifyToken, verifyOperator, trainsController.createTrain)

// GET /api/v1/trains — operator views only their own trains
// trainsRouter.get('/', verifyToken, verifyOperator, trainsController.getMyTrains)

// GET /api/v1/trains/all — passenger views all trains
// public: সবাই train search করতে পারবে
trainsRouter.get("/all", trainsController.getAllTrains)

// GET /api/v1/trains/:id — public, get a single train by ID
trainsRouter.get("/:id", trainsController.getTrainByIdPublic)

// PUT /api/v1/trains/:id — operator updates only their own train
trainsRouter.put('/:id', verifyToken, verifyOperator, trainsController.updateMyTrain)

// DELETE /api/v1/trains/:id — operator deletes only their own train
trainsRouter.delete('/:id', verifyToken, verifyOperator, trainsController.deleteMyTrain)

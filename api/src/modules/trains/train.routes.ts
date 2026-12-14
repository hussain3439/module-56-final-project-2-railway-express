import express, { type Request, type Response } from 'express';
import trainsController from './trains.controller.ts';


export const trainsRouter = express.Router();

trainsRouter.get('/', trainsController.getAllTrains)

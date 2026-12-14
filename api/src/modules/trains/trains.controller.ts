import type { Request, Response } from "express"
import trainsService from "./trains.service.ts"


const getAllTrains = async(req:Request, res:Response) => {
    const trains = await trainsService.loadAllTrains()
    res.send({data: trains})
}

export default {
    getAllTrains
}
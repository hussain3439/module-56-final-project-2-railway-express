import express, { type Request, type Response } from 'express';

export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('Server is comming for availability for rail way road!');
});

availabilityRouter.get('/events', (req:Request, res:Response) => {
    res.send({message: 'Tom TOm'})
})


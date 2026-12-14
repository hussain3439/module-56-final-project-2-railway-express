import { Router } from "express"
import { trainsRouter } from "../modules/trains/train.routes.ts"
import { availabilityRouter } from "../modules/availability/availability.router.ts"
import { paymentRouter } from "../modules/payments/payment.router.ts"

const router = Router()

router.use('/trains', trainsRouter)
router.use('/availability', availabilityRouter)
router.use('/payments', paymentRouter)


// app.listen(5000);
// export default app;
export default router
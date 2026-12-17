import { Router } from "express"
import { trainsRouter } from "../modules/trains/train.routes.ts"
import { availabilityRouter } from "../modules/availability/availability.router.ts"
import { paymentRouter } from "../modules/payments/payment.router.ts"
import { usersRouter } from "../modules/users/user.routes.ts"

const router = Router()

router.use('/trains', trainsRouter)
router.use('/availability', availabilityRouter)
router.use('/payments', paymentRouter)
router.use('/users', usersRouter)


// app.listen(5000);
// export default app;
export default router
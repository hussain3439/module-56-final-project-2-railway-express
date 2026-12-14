import { paymentCollcetion, type Payment } from "./payments.model.ts"

export const loadAllPayments = async():Promise<Payment[]> => {
    const cursor = paymentCollcetion.find();
    const result = await cursor.toArray();
    return result;
}

export default{
    loadAllPayments
}
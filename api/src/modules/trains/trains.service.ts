import { trainCollection, type Train } from "./trains.model.ts";


const loadAllTrains = async():Promise<Train[]> => {
    return trainCollection.find().toArray();
}

export default {
    loadAllTrains
}

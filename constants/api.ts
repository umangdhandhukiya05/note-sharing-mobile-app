import axios from "axios"
import { api } from "./axios"

const fetchAllNotes = async () =>{
    const {data,error} = await api.get("")
}
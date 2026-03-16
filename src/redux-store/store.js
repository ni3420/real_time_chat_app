import { configureStore } from "@reduxjs/toolkit";
import authreducer from "../redux-store/authslice"

export const store=configureStore({
    reducer:{
        auth:authreducer
    }
})
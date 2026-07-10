import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import productRoutes from "./Routes/ProductRoutes.js";
import orderRoutes from "./Routes/OrderRoutes.js";

import categoryRoutes from "./Routes/CategoryRoutes.js";
import authRoutes from "./Routes/AuthRoutes.js"
import staffRoutes from "./Routes/StaffRoutes.js";
import inventoryRoutes from "./Routes/inventoryRoutes.js";

const app=express()
app.use(express.json());





mongoose.connect(process.env.MONGO_URL)
mongoose.connection.on('connected', () => console.log('DATABASE connected'));



app.use(express.json())
app.use(cors())
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/orders", orderRoutes);



const PORT=process.env.PORT|| 8000;

app.listen(PORT,()=>console.log(`server running on ${PORT}`))

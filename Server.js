import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import productRoutes from "./routes/ProductRoutes.js";


import categoryRoutes from "./Routes/CategoryRoutes.js";
import authRoutes from "./Routes/AuthRoutes.js"
import staffRoutes from "./Routes/StaffRoutes.js";
import inventoryRoutes from "./Routes/inventoryRoutes.js";



mongoose.connect(process.env.MONGO_URL)
mongoose.connection.on('connected', () => console.log('DATABASE connected'));

const app=express()

app.use(express.json())
app.use(cors())
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/inventory", inventoryRoutes);


const PORT=process.env.PORT|| 8000;

app.listen(PORT,()=>console.log(`server running on ${PORT}`))

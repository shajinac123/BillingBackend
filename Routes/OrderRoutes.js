import express from "express";

import {
  getOrders,createOrder,getOrderById,updateOrder,cancelOrder,webhook,verifyPayment,getSalesDashboard
} from "../controller/OrderController.js";

const router = express.Router();


router.post("/", createOrder);

router.get("/", getOrders);

router.get("/order/:orderId", getOrderById);

router.put("/:id", updateOrder);

router.put("/cancel/:id", cancelOrder);

router.get("/verify/:orderId", verifyPayment);

router.post("/webhook", webhook);

router.get("/dashboard", getSalesDashboard);
export default router;
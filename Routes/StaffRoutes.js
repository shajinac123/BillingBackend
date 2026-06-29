import express from "express";

import {
  addStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  loginStaff,
} from "../controller/StaffController.js";

const router = express.Router();

// Add Staff
router.post("/", addStaff);

// Staff Login
router.post("/login", loginStaff);

// Get All Staff
router.get("/", getAllStaff);

// Get Single Staff
router.get("/:id", getStaffById);

// Update Staff
router.put("/:id", updateStaff);

// Delete Staff
router.delete("/:id", deleteStaff);

export default router;
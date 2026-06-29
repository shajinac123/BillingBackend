import express from "express";

import {
  getAdmins,
  getAdmin,
  registerAdmin,
  loginAdmin,
  updateAdmin,
  deleteAdmin,
  getProfile,
} from "../controller/AuthController.js";

import authMiddleware from "../middleware/Auth_middleware.js";

const router = express.Router();

// Authentication
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.get("/profile", authMiddleware, getProfile);

// CRUD
router.get("/", authMiddleware, getAdmins);
router.get("/:id", authMiddleware, getAdmin);
router.put("/:id", authMiddleware, updateAdmin);
router.delete("/:id", authMiddleware, deleteAdmin);

export default router;
import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import authUser from "../middleware/auth.js";

const router = express.Router();

router.get("/me", authUser, getProfile); // Lấy thông tin user từ token
router.put("/update", authUser, updateProfile); // Cập nhật profile

export default router;

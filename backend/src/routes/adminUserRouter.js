import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import {
  getAllUsers,
  removeUser,
  toggleLockUser,
  setRole,
  getUserOrders,
  getMonthlyStats,
  getAllUsersWithRank,
} from "../controllers/adminUserController.js";

const router = express.Router();

router.get("/all", adminAuth, getAllUsers);
router.post("/remove", adminAuth, removeUser);
router.post("/toggle-lock", adminAuth, toggleLockUser);
router.post("/set-role", adminAuth, setRole);
router.get("/orders/:id", adminAuth, getUserOrders);
router.get("/stats/monthly", adminAuth, getMonthlyStats);
router.get("/all-with-rank", adminAuth, getAllUsersWithRank);

export default router;

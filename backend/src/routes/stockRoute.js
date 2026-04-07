import express from "express";
import {
  importStock,
  exportStock,
  listInventory,
} from "../controllers/stockController.js";
import adminAuth from "../middleware/adminAuth.js";

const stockRouter = express.Router();

stockRouter.get("/list", adminAuth, listInventory);
stockRouter.post("/import", adminAuth, importStock);
stockRouter.post("/export", adminAuth, exportStock);

export default stockRouter;

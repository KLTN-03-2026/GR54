import express from "express";
import {
  sendChatbotMessage,
  getChatHistory,
  clearChatHistory,
} from "../controllers/chatbotController.js";

const chatbotRouter = express.Router();

chatbotRouter.post("/message", sendChatbotMessage);
chatbotRouter.get("/history/:sessionId", getChatHistory);
chatbotRouter.delete("/history/:sessionId", clearChatHistory);

export default chatbotRouter;
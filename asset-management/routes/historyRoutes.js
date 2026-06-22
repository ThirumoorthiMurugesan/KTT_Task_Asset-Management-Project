import express from "express";
import { getAllHistory, getAssetTimeline } from "../controllers/historyController.js";

const router = express.Router();

router.get("/", getAllHistory);
router.get("/timeline/:assetId", getAssetTimeline);

export default router;

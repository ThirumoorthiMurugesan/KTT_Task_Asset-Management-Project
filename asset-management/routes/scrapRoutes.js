import express from "express";
import {
  getScrapAssetForm,
  getAllScrappedAssets,
  scrapAsset,
} from "../controllers/scrapController.js";

const router = express.Router();

router.get("/", getScrapAssetForm);
router.get("/list", getAllScrappedAssets);
router.post("/", scrapAsset);

export default router;

import express from "express";
import { getIssueAssetForm, getStockView, issueAsset } from "../controllers/issueController.js";
import {
  validateAssetIssue,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

router.get("/", getIssueAssetForm);
router.get("/stock", getStockView);
router.post(
  "/",
  validateAssetIssue(),
  handleValidationErrors,
  issueAsset,
);

export default router;

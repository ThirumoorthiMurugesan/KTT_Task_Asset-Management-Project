import express from "express";
import { getReturnAssetForm, getAllReturns, returnAsset } from "../controllers/returnController.js";
import {
  validateAssetReturn,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

router.get("/", getReturnAssetForm);
router.get("/list", getAllReturns);
router.post(
  "/",
  validateAssetReturn(),
  handleValidationErrors,
  returnAsset,
);

export default router;

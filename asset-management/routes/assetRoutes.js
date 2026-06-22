import express from "express";
import { getAllAssets, getAddAssetForm, getAssetDetails, getEditAssetForm, addAsset, updateAsset, deleteAsset}  from "../controllers/assetController.js";
import {
  validateAsset,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

router.get("/", getAllAssets);
router.get("/add", getAddAssetForm);
router.post(
  "/add",
  validateAsset(),
  handleValidationErrors,
  addAsset,
);
router.get("/view/:id", getAssetDetails);
router.get("/edit/:id", getEditAssetForm);
router.post(
  "/edit/:id",
  validateAsset(),
  handleValidationErrors,
  updateAsset,
);
router.post("/delete/:id", deleteAsset);

export default router;

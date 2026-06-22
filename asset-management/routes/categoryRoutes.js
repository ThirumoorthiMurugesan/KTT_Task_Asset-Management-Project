import express from "express";
import { getAllCategories, getAddCategoryForm, getEditCategoryForm, addCategory, updateCategory, deleteCategory } from "../controllers/categoryController.js";
import {
  validateAssetCategory,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

router.get("/", getAllCategories);
router.get("/add", getAddCategoryForm);
router.post(
  "/add",
  validateAssetCategory(),
  handleValidationErrors,
  addCategory,
);
router.get("/edit/:id", getEditCategoryForm);
router.post(
  "/edit/:id",
  validateAssetCategory(),
  handleValidationErrors,
  updateCategory,
);
router.post("/delete/:id", deleteCategory);

export default router;

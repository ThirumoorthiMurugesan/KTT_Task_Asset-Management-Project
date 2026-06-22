import { AssetCategory } from "../models/index.js";
import { Op } from "sequelize";

export const getAllCategories = async (req, res, next) => {
  try {
    const { search } = req.query;
    let whereClause = {};

    if (search) {
      whereClause = {
        [Op.or]: [
          { categoryName: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ],
      };
    }

    const categories = await AssetCategory.findAll({
      where: whereClause,
      order: [["categoryId", "ASC"]],
    });

    res.render("categories/list", {
      title: "Asset Category Master",
      categories,
      search: search || "",
    });
  } catch (error) {
    next(error);
  }
};

export const getAddCategoryForm = async (req, res, next) => {
  try {
    res.render("categories/add", {
      title: "Add Category",
      category: null,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const addCategory = async (req, res, next) => {
  try {
    const { categoryName, description } = req.body;

    const category = await AssetCategory.create({
      categoryName,
      description,
    });

    res.json({
      success: true,
      message: "Category added successfully",
      category,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

export const getEditCategoryForm = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await AssetCategory.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.render("categories/edit", {
      title: "Edit Category",
      category,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { categoryName, description } = req.body;

    const category = await AssetCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await category.update({
      categoryName,
      description,
    });

    res.json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await AssetCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await category.destroy();

    res.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

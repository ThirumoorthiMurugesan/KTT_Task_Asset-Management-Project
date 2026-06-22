import { Asset, AssetCategory, AssetHistory } from "../models/index.js";
import { Op } from "sequelize";

// Generate unique asset ID
const generateAssetId = async () => {
  const lastAsset = await Asset.findOne({
    order: [["assetId", "DESC"]],
  });

  let nextNumber = 1;
  if (lastAsset && lastAsset.assetId) {
    const lastNumber = parseInt(lastAsset.assetId.replace("AST", ""));
    nextNumber = lastNumber + 1;
  }

  return `AST${String(nextNumber).padStart(4, "0")}`;
};

// Get all assets
export const getAllAssets = async (req, res, next) => {
  try {
    const {
      search,
      searchType,
      category,
      status,
      page = 1,
      pageSize = 10,
    } = req.query;
    const offset = (page - 1) * pageSize;

    let whereClause = {};

    // Search filters
    if (search && searchType) {
      if (searchType === "assetId") {
        whereClause.assetId = { [Op.iLike]: `%${search}%` };
      } else if (searchType === "serialNumber") {
        whereClause.serialNumber = { [Op.iLike]: `%${search}%` };
      } else if (searchType === "make") {
        whereClause.make = { [Op.iLike]: `%${search}%` };
      } else if (searchType === "model") {
        whereClause.model = { [Op.iLike]: `%${search}%` };
      }
    }

    if (category) {
      whereClause.categoryId = category;
    }

    if (status && status !== "all") {
      whereClause.status = status;
    }

    const { count, rows } = await Asset.findAndCountAll({
      where: whereClause,
      include: [{ model: AssetCategory, as: "category" }],
      offset,
      limit: parseInt(pageSize),
      order: [["assetId", "ASC"]],
    });

    const categories = await AssetCategory.findAll();

    res.render("assets/list", {
      title: "Asset Master",
      assets: rows,
      categories,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
      search: search || "",
      searchType: searchType || "",
      category: category || "",
      status: status || "",
    });
  } catch (error) {
    next(error);
  }
};

// Get add asset form
export const getAddAssetForm = async (req, res, next) => {
  try {
    const categories = await AssetCategory.findAll();
    const assetId = await generateAssetId();

    res.render("assets/add", {
      title: "Add Asset",
      asset: null,
      categories,
      assetId,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

// Add asset
export const addAsset = async (req, res, next) => {
  try {
    const {
      assetId,
      serialNumber,
      categoryId,
      make,
      model,
      purchaseDate,
      purchasePrice,
      vendor,
      branch,
      status,
    } = req.body;

    // Ensure every field is required
    if (
      !serialNumber ||
      !categoryId ||
      !make ||
      !model ||
      !purchaseDate ||
      purchasePrice === undefined ||
      purchasePrice === null ||
      purchasePrice === "" ||
      !vendor ||
      !branch
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Ensure purchaseDate <= current date
    const pDate = new Date(purchaseDate);
    const currentDate = new Date();
    pDate.setHours(0, 0, 0, 0);
    currentDate.setHours(23, 59, 59, 999);
    if (pDate > currentDate) {
      return res.status(400).json({
        success: false,
        message: "Purchase date cannot be in the future",
      });
    }

    // Check duplicate serial number
    const existingAsset = await Asset.findOne({ where: { serialNumber } });
    if (existingAsset) {
      return res.status(400).json({
        success: false,
        message: "Serial number already exists",
      });
    }

    const asset = await Asset.create({
      assetId,
      serialNumber,
      categoryId: parseInt(categoryId),
      make,
      model,
      purchaseDate,
      purchasePrice: parseFloat(purchasePrice),
      vendor,
      branch,
      status: status || "In Stock",
    });

    // Create history record
    await AssetHistory.create({
      assetId,
      action: "Purchased",
      actionDate: purchaseDate,
      description: `Asset purchased from ${vendor}`,
      remarks: `Make: ${make}, Model: ${model}`,
    });

    res.json({
      success: true,
      message: "Asset added successfully",
      asset,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const msg = error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({
        success: false,
        message: msg || "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

// Get asset details
export const getAssetDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const asset = await Asset.findByPk(id, {
      include: [
        { model: AssetCategory, as: "category" },
        { model: AssetHistory, as: "history", order: [["actionDate", "DESC"]] },
      ],
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    res.render("assets/view", {
      title: "Asset Details",
      asset,
    });
  } catch (error) {
    next(error);
  }
};

// Get edit asset form
export const getEditAssetForm = async (req, res, next) => {
  try {
    const { id } = req.params;
    const asset = await Asset.findByPk(id);
    const categories = await AssetCategory.findAll();

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    res.render("assets/edit", {
      title: "Edit Asset",
      asset,
      categories,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

// Update asset
export const updateAsset = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      serialNumber,
      categoryId,
      make,
      model,
      purchaseDate,
      purchasePrice,
      vendor,
      branch,
      status,
    } = req.body;

    // Ensure every field is required
    if (
      !serialNumber ||
      !categoryId ||
      !make ||
      !model ||
      !purchaseDate ||
      purchasePrice === undefined ||
      purchasePrice === null ||
      purchasePrice === "" ||
      !vendor ||
      !branch
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Ensure purchaseDate <= current date
    const pDate = new Date(purchaseDate);
    const currentDate = new Date();
    pDate.setHours(0, 0, 0, 0);
    currentDate.setHours(23, 59, 59, 999);
    if (pDate > currentDate) {
      return res.status(400).json({
        success: false,
        message: "Purchase date cannot be in the future",
      });
    }

    const asset = await Asset.findByPk(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    // Check duplicate serial number (if changed)
    if (serialNumber !== asset.serialNumber) {
      const existingAsset = await Asset.findOne({ where: { serialNumber } });
      if (existingAsset) {
        return res.status(400).json({
          success: false,
          message: "Serial number already exists",
        });
      }
    }

    await asset.update({
      serialNumber,
      categoryId: parseInt(categoryId),
      make,
      model,
      purchaseDate,
      purchasePrice: parseFloat(purchasePrice),
      vendor,
      branch,
      status,
    });

    res.json({
      success: true,
      message: "Asset updated successfully",
      asset,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const msg = error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({
        success: false,
        message: msg || "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

// Delete asset
export const deleteAsset = async (req, res, next) => {
  try {
    const { id } = req.params;

    const asset = await Asset.findByPk(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    await asset.destroy();

    res.json({
      success: true,
      message: "Asset deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

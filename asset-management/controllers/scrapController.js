import { Asset, AssetHistory } from "../models/index.js";
import { Op } from "sequelize";

export const getScrapAssetForm = async (req, res, next) => {
  try {
    const assets = await Asset.findAll({
      where: {
        status: { [Op.ne]: "Scrapped" },
      },
    });

    res.render("scrap/form", {
      title: "Scrap Asset",
      assets,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const getAllScrappedAssets = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const { count, rows } = await Asset.findAndCountAll({
      where: { status: "Scrapped" },
      offset,
      limit: parseInt(pageSize),
      order: [["assetId", "ASC"]],
    });

    res.render("scrap/list", {
      title: "Scrapped Assets",
      assets: rows,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (error) {
    next(error);
  }
};

export const scrapAsset = async (req, res, next) => {
  try {
    const { assetId, scrapDate, scrapReason, notes } = req.body;

    const asset = await Asset.findByPk(assetId);
    if (!asset) {
      return res.status(400).json({
        success: false,
        message: "Asset not found",
      });
    }

    if (asset.status === "Scrapped") {
      return res.status(400).json({
        success: false,
        message: "Asset is already scrapped",
      });
    }

    await asset.update({ status: "Scrapped" });

    await AssetHistory.create({
      assetId,
      action: "Scrapped",
      actionDate: scrapDate,
      description: `Asset scrapped - Reason: ${scrapReason}`,
      remarks: notes,
    });

    res.json({
      success: true,
      message: "Asset scrapped successfully",
      asset,
    });
  } catch (error) {
    next(error);
  }
};

import { AssetHistory, Asset, Employee } from "../models/index.js";
import { Op } from "sequelize";

export const getAllHistory = async (req, res, next) => {
  try {
    const { search, action, page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    let whereClause = {};

    if (search) {
      whereClause = {
        [Op.or]: [
          { assetId: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ],
      };
    }

    if (action) {
      whereClause.action = action;
    }

    const { count, rows } = await AssetHistory.findAndCountAll({
      where: whereClause,
      include: [
        { model: Asset, as: "asset" },
        { model: Employee, as: "employee" },
      ],
      offset,
      limit: parseInt(pageSize),
      order: [["actionDate", "DESC"]],
    });

    res.render("history/list", {
      title: "Asset History",
      history: rows,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
      search: search || "",
      action: action || "",
    });
  } catch (error) {
    next(error);
  }
};

export const getAssetTimeline = async (req, res, next) => {
  try {
    const { assetId } = req.params;

    const asset = await Asset.findByPk(assetId);
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    const history = await AssetHistory.findAll({
      where: { assetId },
      include: [{ model: Employee, as: "employee" }],
      order: [["actionDate", "ASC"]],
    });

    res.render("history/timeline", {
      title: "Asset Timeline",
      asset,
      history,
    });
  } catch (error) {
    next(error);
  }
};

import { AssetIssue, Asset, Employee, AssetHistory } from "../models/index.js";
import { Op } from "sequelize";

export const getReturnAssetForm = async (req, res, next) => {
  try {
    const issuedAssets = await AssetIssue.findAll({
      where: { returnDate: null },
      include: [
        { model: Asset, as: "asset" },
        { model: Employee, as: "employee" },
      ],
    });

    res.render("return/form", {
      title: "Return Asset",
      issuedAssets,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const getAllReturns = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const { count, rows } = await AssetIssue.findAndCountAll({
      where: { returnDate: { [Op.ne]: null } },
      include: [
        { model: Asset, as: "asset" },
        { model: Employee, as: "employee" },
      ],
      offset,
      limit: parseInt(pageSize),
      order: [["returnDate", "DESC"]],
    });

    res.render("return/list", {
      title: "Asset Returns",
      returns: rows,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (error) {
    next(error);
  }
};

export const returnAsset = async (req, res, next) => {
  try {
    const { issueId, returnDate, returnReason, notes } = req.body;

    const assetIssue = await AssetIssue.findByPk(issueId);
    if (!assetIssue) {
      return res.status(400).json({
        success: false,
        message: "Issue record not found",
      });
    }

    // Validate return date >= issue date
    const iDate = new Date(assetIssue.issueDate);
    const rDate = new Date(returnDate);
    iDate.setHours(0, 0, 0, 0);
    rDate.setHours(0, 0, 0, 0);

    if (rDate < iDate) {
      return res.status(400).json({
        success: false,
        message: `Return date cannot be earlier than the issue date (${new Date(assetIssue.issueDate).toLocaleDateString()})`,
      });
    }

    const asset = await Asset.findByPk(assetIssue.assetId);

    // Determine new status based on reason
    let newStatus = "In Stock";
    if (returnReason === "Upgrade" || returnReason === "Repair") {
      newStatus = "Repair";
    }

    await asset.update({ status: newStatus });

    await assetIssue.update({
      returnDate,
      returnReason,
      notes,
    });

    await AssetHistory.create({
      assetId: assetIssue.assetId,
      action: returnReason === "Upgrade" || returnReason === "Repair" ? "Repair" : "Returned",
      employeeId: assetIssue.employeeId,
      actionDate: returnDate,
      description: `Asset returned - Reason: ${returnReason}`,
      remarks: notes,
    });

    res.json({
      success: true,
      message: "Asset returned successfully",
      assetIssue,
    });
  } catch (error) {
    next(error);
  }
};

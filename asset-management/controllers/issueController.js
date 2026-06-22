import { AssetIssue, Asset, Employee, AssetHistory, AssetCategory } from "../models/index.js";
import { Op } from "sequelize";

export const getIssueAssetForm = async (req, res, next) => {
  try {
    const employees = await Employee.findAll({ where: { status: "Active" } });
    const assets = await Asset.findAll({ where: { status: "In Stock" } });

    res.render("issue/form", {
      title: "Issue Asset",
      employees,
      assets,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const getStockView = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    const { count, rows } = await Asset.findAndCountAll({
      where: { status: "In Stock" },
      include: [{ model: AssetCategory, as: "category" }],
      offset,
      limit: parseInt(pageSize),
      order: [["assetId", "ASC"]],
    });

    const totalValue =
      (await Asset.sum("purchasePrice", { where: { status: "In Stock" } })) ||
      0;

    res.render("issue/stock", {
      title: "Stock View",
      assets: rows,
      total: count,
      totalValue: parseFloat(totalValue).toFixed(2),
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (error) {
    next(error);
  }
};

export const issueAsset = async (req, res, next) => {
  try {
    const { employeeId, assetId, issueDate, notes } = req.body;

    const asset = await Asset.findByPk(assetId);
    if (!asset || asset.status !== "In Stock") {
      return res.status(400).json({
        success: false,
        message: "Asset is not available for issue",
      });
    }

    const employee = await Employee.findByPk(employeeId);
    if (!employee) {
      return res.status(400).json({
        success: false,
        message: "Employee not found",
      });
    }

    const pDate = new Date(asset.purchaseDate);
    const iDate = new Date(issueDate);
    pDate.setHours(0, 0, 0, 0);
    iDate.setHours(0, 0, 0, 0);

    if (iDate < pDate) {
      return res.status(400).json({
        success: false,
        message: `Issue date cannot be earlier than the asset's purchase date (${new Date(asset.purchaseDate).toLocaleDateString()})`,
      });
    }

    const assetIssue = await AssetIssue.create({
      employeeId,
      assetId,
      issueDate,
      notes,
    });

    await asset.update({ status: "Issued" });

    await AssetHistory.create({
      assetId,
      action: "Issued",
      employeeId,
      actionDate: issueDate,
      description: `Asset issued to ${employee.name}`,
      remarks: notes,
    });

    res.json({
      success: true,
      message: "Asset issued successfully",
      assetIssue,
    });
  } catch (error) {
    next(error);
  }
};

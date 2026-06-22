import {
  Employee,
  Asset
} from "../models/index.js";


export const getDashboard = async (req, res, next) => {
  try {
    const totalEmployees = await Employee.count();
    const totalAssets = await Asset.count();
    const assetsInStock = await Asset.count({ where: { status: "In Stock" } });
    const issuedAssets = await Asset.count({ where: { status: "Issued" } });
    const assetsUnderRepair = await Asset.count({
      where: { status: "Repair" },
    });
    const scrappedAssets = await Asset.count({ where: { status: "Scrapped" } });

 
    const stockValue =
      (await Asset.sum("purchasePrice", { where: { status: "In Stock" } })) ||
      0;

    res.render("dashboard/index", {
      title: "Dashboard",
      totalEmployees,
      totalAssets,
      assetsInStock,
      issuedAssets,
      assetsUnderRepair,
      scrappedAssets,
      stockValue: parseFloat(stockValue).toFixed(2),
    });
  } catch (error) {
    next(error);
  }
};

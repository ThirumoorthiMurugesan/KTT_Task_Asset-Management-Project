import Employee from "./Employee.js";
import AssetCategory from "./AssetCategory.js";
import Asset from "./Asset.js";
import AssetIssue from "./AssetIssue.js";
import AssetHistory from "./AssetHistory.js";
import sequelize from "../config/sequelize.js";

// Set up associations
AssetCategory.hasMany(Asset, { foreignKey: "categoryId", as: "assets" });
Asset.belongsTo(AssetCategory, { foreignKey: "categoryId", as: "category" });

Employee.hasMany(AssetIssue, { foreignKey: "employeeId", as: "assetIssues" });
AssetIssue.belongsTo(Employee, { foreignKey: "employeeId", as: "employee" });

Asset.hasMany(AssetIssue, { foreignKey: "assetId", as: "issues" });
AssetIssue.belongsTo(Asset, { foreignKey: "assetId", as: "asset" });

Asset.hasMany(AssetHistory, { foreignKey: "assetId", as: "history" });
AssetHistory.belongsTo(Asset, { foreignKey: "assetId", as: "asset" });

AssetHistory.belongsTo(Employee, {
  foreignKey: "employeeId",
  as: "employee",
  constraints: false,
});

export { sequelize, Employee, AssetCategory, Asset, AssetIssue, AssetHistory };

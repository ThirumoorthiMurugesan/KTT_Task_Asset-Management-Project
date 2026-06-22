import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const AssetHistory = sequelize.define(
  "AssetHistory",
  {
    historyId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    assetId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: "Asset",
        key: "assetId",
      },
    },
    action: {
      type: DataTypes.ENUM(
        "Purchased",
        "Issued",
        "Returned",
        "Repair",
        "Scrapped",
      ),
      allowNull: false,
    },
    employeeId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: "Employee",
        key: "employeeId",
      },
    },
    actionDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "AssetHistory",
    timestamps: true,
  },
);

export default AssetHistory;

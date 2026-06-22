import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const AssetIssue = sequelize.define(
  "AssetIssue",
  {
    issueId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    employeeId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: "Employee",
        key: "employeeId",
      },
    },
    assetId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: "Asset",
        key: "assetId",
      },
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    returnReason: {
      type: DataTypes.ENUM(
        "Upgrade",
        "Repair",
        "Resignation",
        "Replacement",
        "Other",
      ),
      allowNull: true,
    },
    returnDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "AssetIssue",
    timestamps: true,
  },
);

export default AssetIssue;

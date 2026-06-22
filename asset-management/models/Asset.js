import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const Asset = sequelize.define(
  "Asset",
  {
    assetId: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    serialNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "AssetCategory",
        key: "categoryId",
      },
    },
    make: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    model: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    purchaseDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    purchasePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: true,
      },
    },
    vendor: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    branch: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    status: {
      type: DataTypes.ENUM("In Stock", "Issued", "Repair", "Scrapped"),
      defaultValue: "In Stock",
      allowNull: false,
    },
  },
  {
    tableName: "Asset",
    timestamps: true,
  },
);

export default Asset;

import { DataTypes } from "sequelize";
import sequelize from "../config/sequelize.js";

const AssetCategory = sequelize.define(
  "AssetCategory",
  {
    categoryId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    categoryName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "AssetCategory",
    timestamps: true,
  },
);
export default AssetCategory;

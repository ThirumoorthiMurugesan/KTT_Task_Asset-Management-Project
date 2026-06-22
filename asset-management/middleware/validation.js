import { body, validationResult } from "express-validator";

// Validation middleware
const validateEmployee = () => {
  return [
    body("employeeId").notEmpty().withMessage("Employee ID is required"),
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("department").notEmpty().withMessage("Department is required"),
    body("designation").notEmpty().withMessage("Designation is required"),
    body("branch").notEmpty().withMessage("Branch is required"),
    body("status").isIn(["Active", "Inactive"]).withMessage("Invalid status"),
  ];
};

const validateAssetCategory = () => {
  return [
    body("categoryName").notEmpty().withMessage("Category name is required"),
    body("description").optional(),
  ];
};

const validateAsset = () => {
  return [
    body("assetId").notEmpty().withMessage("Asset ID is required"),
    body("serialNumber").notEmpty().withMessage("Serial number is required"),
    body("categoryId").isInt().withMessage("Valid category is required"),
    body("make").notEmpty().withMessage("Make is required"),
    body("model").notEmpty().withMessage("Model is required"),
    body("purchaseDate")
      .isISO8601()
      .withMessage("Valid purchase date is required"),
    body("purchasePrice").isDecimal().withMessage("Valid price is required"),
    body("vendor").notEmpty().withMessage("Vendor is required"),
    body("branch").notEmpty().withMessage("Branch is required"),
  ];
};

const validateAssetIssue = () => {
  return [
    body("employeeId").notEmpty().withMessage("Employee is required"),
    body("assetId").notEmpty().withMessage("Asset is required"),
    body("issueDate").isISO8601().withMessage("Valid issue date is required"),
  ];
};

const validateAssetReturn = () => {
  return [
    body("returnReason")
      .isIn(["Upgrade", "Repair", "Resignation", "Replacement", "Other"])
      .withMessage("Valid return reason is required"),
    body("returnDate").isISO8601().withMessage("Valid return date is required"),
  ];
};

// Validation handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }
  next();
};

export {
  validateEmployee,
  validateAssetCategory,
  validateAsset,
  validateAssetIssue,
  validateAssetReturn,
  handleValidationErrors,
};

import express from "express";
import { getAllEmployees, getAddEmployeeForm, getEmployeeDetails, getEditEmployeeForm, updateEmployee, deleteEmployee, addEmployee } from "../controllers/employeeController.js";
import {
  validateEmployee,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

router.get("/", getAllEmployees);
router.get("/add", getAddEmployeeForm);
router.post(
  "/add",
  validateEmployee(),
  handleValidationErrors,
  addEmployee,
);
router.get("/view/:id", getEmployeeDetails);
router.get("/edit/:id", getEditEmployeeForm);
router.post(
  "/edit/:id",
  validateEmployee(),
  handleValidationErrors,
 updateEmployee,
);
router.post("/delete/:id", deleteEmployee);

export default router;

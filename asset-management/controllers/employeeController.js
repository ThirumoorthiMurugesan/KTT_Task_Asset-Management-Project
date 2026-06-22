import { Employee } from "../models/index.js";
import { Op } from "sequelize";

export const getAllEmployees = async (req, res, next) => {
  try {
    const { search, status, page = 1, pageSize = 10 } = req.query;
    const offset = (page - 1) * pageSize;

    let whereClause = {};
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { employeeId: { [Op.iLike]: `%${search}%` } },
        ],
      };
    }
    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Employee.findAndCountAll({
      where: whereClause,
      offset,
      limit: parseInt(pageSize),
      order: [["employeeId", "ASC"]],
    });

    res.render("employees/list", {
      title: "Employee Master",
      employees: rows,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(count / pageSize),
      search: search || "",
      status: status || "",
    });
  } catch (error) {
    next(error);
  }
};

export const getAddEmployeeForm = async (req, res, next) => {
  try {
    res.render("employees/add", {
      title: "Add Employee",
      employee: null,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const addEmployee = async (req, res, next) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      branch,
      status,
    } = req.body;

    const existingEmployee = await Employee.findByPk(employeeId);
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    const existingEmail = await Employee.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const existingPhone = await Employee.findOne({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: "Phone number already exists",
      });
    }

    const employee = await Employee.create({
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      branch,
      status: status || "Active",
    });

    res.json({
      success: true,
      message: "Employee added successfully",
      employee,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const msg = error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({
        success: false,
        message: msg || "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

export const getEmployeeDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByPk(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.render("employees/view", {
      title: "Employee Details",
      employee,
    });
  } catch (error) {
    next(error);
  }
};

export const getEditEmployeeForm = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByPk(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.render("employees/edit", {
      title: "Edit Employee",
      employee,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, department, designation, branch, status } =
      req.body;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const existingEmail = await Employee.findOne({
      where: {
        email,
        employeeId: { [Op.ne]: id },
      },
    });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const existingPhone = await Employee.findOne({
      where: {
        phone,
        employeeId: { [Op.ne]: id },
      },
    });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: "Phone number already exists",
      });
    }

    await employee.update({
      name,
      email,
      phone,
      department,
      designation,
      branch,
      status,
    });

    res.json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const msg = error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({
        success: false,
        message: msg || "Validation error",
        errors: error.errors,
      });
    }
    next(error);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    await employee.destroy();

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

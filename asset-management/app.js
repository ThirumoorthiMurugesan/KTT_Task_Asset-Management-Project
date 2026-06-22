import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { sequelize } from "./models/index.js";
import errorHandler from "./middleware/errorHandler.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import returnRoutes from "./routes/returnRoutes.js";
import scrapRoutes from "./routes/scrapRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";


const __filename = fileURLToPath(import.meta.url);
console.log("file path data",__filename);
const __dirname = path.dirname(__filename);
const app = express();
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


app.use((req, res, next) => {
  res.locals.appName = process.env.APP_NAME || "Asset Management System";
  res.locals.currentYear = new Date().getFullYear();
  next();
});


app.get("/", (req, res) => {
  res.redirect("/dashboard");
});


app.use("/dashboard", dashboardRoutes);
app.use("/employees", employeeRoutes);
app.use("/categories", categoryRoutes);
app.use("/assets", assetRoutes);
app.use("/issue", issueRoutes);
app.use("/return", returnRoutes);
app.use("/scrap", scrapRoutes);
app.use("/history", historyRoutes);


app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page Not Found",
    url: req.originalUrl,
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connection established.");

    await sequelize.sync({ alter: false });
    console.log("✅ Database models synchronized.");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
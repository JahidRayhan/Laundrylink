import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app: Application = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "LaundryLink API is running." });
});

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

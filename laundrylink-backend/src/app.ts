import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app: Application = express();

app.use(helmet());

// Allow only the origins listed in the CORS env var (comma-separated),
// e.g. CORS=https://laundrylinkaapp.netlify.app,http://localhost:5173
// Requests with no origin (mobile apps, curl, Postman) are always allowed.
const allowedOrigins = (process.env.CORS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "LaundryLink API is running." });
});

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
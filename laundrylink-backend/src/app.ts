import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app: Application = express();

// crossOriginResourcePolicy must be relaxed to "cross-origin" here - helmet's
// default ("same-origin") silently blocks the browser from reading API
// responses when the frontend (Netlify) and backend (Render) are on
// different origins, independent of the cors() middleware below being
// correctly configured. This is a different browser mechanism than CORS
// and easy to miss even when CORS itself is fine.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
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

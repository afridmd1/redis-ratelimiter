import express from "express";

//middlewares
import rateLimiter from "./middlewares/rateLimiter.js";

const PORT = process.env.PORT || 8080;

const app = express();

//middlewares
app.set("trust proxy", 1);
app.use(rateLimiter);
app.use(express.json());

app.get("/", (req, res) => {
  return res
    .status(200)
    .json({ success: true, message: "Welcome to the Rate Limiter API." });
});

app.use((req, res) => {
  return res.status(404).json({ success: false, message: "API Not found." });
});

app.use((err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error.";

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

const express = require("express");
const app = express();
const authRoutes = require("./routes/auth");

app.use(express.json());
app.use("/auth", authRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "identity-service ok" });
});

app.listen(7004, () => {
  console.log("Identity service running on port 7004");
});

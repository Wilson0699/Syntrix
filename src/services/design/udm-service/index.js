const express = require("express");
const app = express();
const udmRoutes = require("./routes/udm");

app.use(express.json());
app.use("/udm", udmRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "udm-service ok" });
});

app.listen(7002, () => {
  console.log("UDM service running on port 7002");
});

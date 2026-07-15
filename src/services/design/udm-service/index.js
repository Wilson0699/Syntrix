const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "udm-service ok" });
});

app.listen(7002, () => {
  console.log("UDM service running on port 7002");
});

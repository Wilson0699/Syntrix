const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "identity-service ok" });
});

app.listen(7004, () => {
  console.log("Identity service running on port 7004");
});

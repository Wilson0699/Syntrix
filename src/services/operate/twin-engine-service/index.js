const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "twin-engine ok" });
});

app.listen(7001, () => {
  console.log("Twin Engine service running on port 7001");
});

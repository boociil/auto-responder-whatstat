// Entry point: jalankan dengan `npm start`.
const config = require("./config");
const app = require("./app");
const { testConnection } = require("./config/database");

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
  testConnection();
});

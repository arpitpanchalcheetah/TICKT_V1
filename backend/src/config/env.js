module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 4000,
  JWT_SECRET: process.env.JWT_SECRET,
  DB_URL: process.env.DB_URL,
};

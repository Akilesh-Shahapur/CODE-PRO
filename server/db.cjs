const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
const useSsl = process.env.DB_SSL === "true";
const sslConfig = useSsl
  ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
  : undefined;

const poolConfig = connectionUrl
  ? {
      uri: connectionUrl,
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
      queueLimit: 0,
      ...(sslConfig ? { ssl: sslConfig } : {})
    }
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "codepro",
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
      queueLimit: 0,
      ...(sslConfig ? { ssl: sslConfig } : {})
    };

const db = mysql.createPool(poolConfig);

module.exports = db;

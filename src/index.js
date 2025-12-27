import dotenv from "dotenv";
import express from "express";
import DB from "./postgre.js";

dotenv.config({ path: ".env" });

// Wait for PostrgeSQL to start
// Yes, I am too lazy to make Docker healthcheck
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await delay(5000);

const db = new DB();
await db.connect();

const server = express();
server.use(express.static("src/front"));
server.get("/api/easter", async (req, res) =>
  res.redirect("https://youtu.be/dQw4w9WgXcQ"),
);
server.get("/api/v1/managers", async (req, res) => {
  const managers = await db.getManagers();
  res.json(managers);
});
server.get("/api/v1/companies4manager/:id", async (req, res) => {
  const companies = await db.getCompaniesByManagerId(req.params.id);
  res.json(companies);
});

console.log("Started listening!");
server.listen(3000);

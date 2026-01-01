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
server.use(express.json());
server.use(express.static("src/front"));
server.get("/api/easter", async (req, res) =>
  res.redirect("https://youtu.be/dQw4w9WgXcQ"),
);

server.get("/api/v1/managers", async (req, res) => {
  const managers = await db.getManagers();
  res.json(managers);
});

server.put("/api/v1/manager", async (req, res) => {
  const { name, profile, company_limit } = req.body;
  const manager = await db.createManager(name, profile, company_limit);
  res.json(manager);
});

server.patch("/api/v1/manager", async (req, res) => {
  const { manager_id, name, profile, company_limit } = req.body;
  const manager = await db.updateManager(
    manager_id,
    name,
    profile,
    company_limit,
  );
  res.json(manager);
});

server.delete("/api/v1/manager/:id", async (req, res) => {
  const id = req.params.id;
  const manager = await db.deleteManager(id);
  res.json(manager);
});

server.get("/api/v1/companies4manager/:id", async (req, res) => {
  const companies = await db.getCompaniesByManagerId(req.params.id);
  res.json(companies);
});

server.get("/api/v1/profile/:id", async (req, res) => {
  const profile = await db.getProfileById(req.params.id);
  res.json(profile);
});

server.put("/api/v1/profile", async (req, res) => {
  const { name } = req.body;
  const profile = await db.createProfile(name);
  res.json(profile);
});

server.get("/api/v1/profiles", async (req, res) => {
  const profiles = await db.getProfiles();
  res.json(profiles);
});

server.put("/api/v1/company", async (req, res) => {
  const { name, manager_id } = req.body;
  const company = await db.createCompany(name, manager_id);
  res.json(company);
});

server.delete("/api/v1/company/:id", async (req, res) => {
  const id = req.params.id;
  const company = await db.deleteCompany(id);
  res.json(company);
});

server.patch("/api/v1/company", async (req, res) => {
  const { company_id, manager_id } = req.body;
  const company = await db.moveCompanyToManager(company_id, manager_id);
  res.json(company);
});

console.log("Started listening!");
server.listen(3000);

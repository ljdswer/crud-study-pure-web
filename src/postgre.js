import pg from "pg";

export default class DB {
  #client = null;

  constructor() {
    this.#client = new pg.Client();
  }

  async connect() {
    await this.#client.connect();
  }

  async disconnect() {
    await this.#client.end();
  }

  async getManagers() {
    const result = await this.#client.query("SELECT * FROM managers");
    return result.rows;
  }

  async createManager(name, profile) {
    const result = await this.#client.query(
      "INSERT INTO managers (name, profile) VALUES ($1, $2) RETURNING *",
      [name, profile],
    );
    return result.rows[0];
  }

  async deleteManager(id) {
    const companyCount = await this.#client.query(
      "SELECT COUNT(id) FROM companies WHERE manager = $1",
      [id],
    );
    if (companyCount.rows[0].count > 0) {
      return undefined;
    }
    const result = await this.#client.query(
      "DELETE FROM managers WHERE id = $1 RETURNING *",
      [id],
    );
    return result.rows[0];
  }

  async getCompaniesByManagerId(managerId) {
    const result = await this.#client.query(
      "SELECT * FROM companies WHERE manager = $1",
      [managerId],
    );
    return result.rows;
  }

  async getProfileById(profileId) {
    const result = await this.#client.query(
      "SELECT * FROM profiles WHERE id = $1",
      [profileId],
    );
    return result.rows[0];
  }

  async createCompany(name, manager_id) {
    const result = await this.#client.query(
      "INSERT INTO companies (id, name, manager, profile) VALUES (uuid_generate_v4(), $1, $2, (SELECT profile FROM managers WHERE id = $2)) RETURNING *",
      [name, manager_id],
    );
    return result.rows[0];
  }

  async deleteCompany(id) {
    const result = await this.#client.query(
      "DELETE FROM companies WHERE id = $1",
      [id],
    );
    return result.rows[0];
  }

  async moveCompanyToManager(id, manager_id) {
    const result = await this.#client.query(
      "UPDATE companies SET manager = $1 WHERE id = $2 AND profile = (SELECT profile FROM managers WHERE id = $1) RETURNING *",
      [manager_id, id],
    );
    return result.rows[0];
  }

  async getProfiles() {
    const result = await this.#client.query("SELECT * FROM profiles");
    return result.rows;
  }
}

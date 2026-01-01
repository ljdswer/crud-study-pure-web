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
    const result = await this.#client.query(
      "SELECT m.*, p.name as profile_name FROM managers m join profiles p on m.profile = p.id",
    );
    return result.rows;
  }

  async createManager(name, profile, company_limit) {
    const result = await this.#client.query(
      "INSERT INTO managers (id, name, profile, company_limit) VALUES (uuid_generate_v4(), $1, $2, $3) RETURNING *",
      [name, profile, company_limit],
    );
    return result.rows[0];
  }

  async updateManager(manager_id, manager_name, profile, company_limit) {
    const result = await this.#client.query(
      "SELECT update_manager($1, $2, $3, $4)",
      [manager_id, profile, manager_name, company_limit],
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

  async createProfile(name) {
    const result = await this.#client.query(
      "INSERT INTO profiles (name) VALUES ($1) RETURNING *",
      [name],
    );
    return result.rows[0];
  }

  async getProfileById(profileId) {
    const result = await this.#client.query(
      "SELECT * FROM profiles WHERE id = $1",
      [profileId],
    );
    return result.rows[0];
  }

  async createCompany(name, manager_id) {
    const result = await this.#client.query("SELECT create_company($1, $2)", [
      name,
      manager_id,
    ]);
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
      "select * from move_company($1, $2)",
      [manager_id, id],
    );
    return result.rows[0];
  }

  async getProfiles() {
    const result = await this.#client.query("SELECT * FROM profiles");
    return result.rows;
  }
}

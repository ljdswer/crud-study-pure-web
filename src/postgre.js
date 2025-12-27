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

  async getCompaniesByManagerId(managerId) {
    const result = await this.#client.query(
      "SELECT * FROM companies WHERE manager = $1",
      [managerId],
    );
    return result.rows;
  }
}

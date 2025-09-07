require('dotenv').config();
const { Pool } = require('pg');

class DBWorker {

    constructor() {
        this.client = new Pool({
            connectionString: process.env.DATABASE_URL
        })
    }

    client = null

    async getUsers() {
        let res = await this.client.query('SELECT * FROM users');
        return res.rows
    }
    async getPartys(id) {
        let res = await this.client.query('SELECT * FROM users WHERE telegram_id = $1', [id]);
        let game = []
        if(res.rows.length) {
            for(let i = 0; i < res.rows[0].partys.length; i++) {
                let partys = await this.client.query('SELECT * FROM partys WHERE id = $1', [res.rows[0].partys[i]]);
                game = [...game, partys.rows[0]]
            }
        }
        return game
    }
}
const db_worker = new DBWorker()

module.exports = db_worker
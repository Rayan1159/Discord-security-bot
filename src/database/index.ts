import { Sequelize } from "sequelize";
import "dotenv/config"

export const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: process.env.DB_STORAGE || "./db.sqlite",
    logging: false
})

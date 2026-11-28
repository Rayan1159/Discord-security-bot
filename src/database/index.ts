import { Sequelize } from "sequelize";
import "dotenv/config"

export const sequelize = new Sequelize({
    dialect: process.env.ENVIRONMENT === "prod" ? "mysql" : "sqlite",
    storage: process.env.ENVIRONMENT === "dev"
         ? process.env.DB_STORAGE || "./db.sqlite" : undefined,
    logging: false,
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSOWRD,
    host: process.env.DB_HOST,
})

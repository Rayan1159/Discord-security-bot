import { Sequelize } from "sequelize";
import "dotenv/config"

export const sequelize = new Sequelize({
    dialect: process.env.ENVIRONMENT === "prod" ? "mysql" : "sqlite",
    storage: process.env.ENVIRONMENT === "dev"
         ? process.env.DB_STORAGE || "./db.sqlite" : undefined,
    logging: false
})

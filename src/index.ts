import { SapphireClient } from '@sapphire/framework';
import { GatewayIntentBits } from 'discord.js';
import { sequelize } from './database';

import startWebServer  from "./express"

import './database/models/user';
import './database/models/guild';
import './database/models/bot-settings';

import 'dotenv/config';

export const client = new SapphireClient({
	intents: [
		GatewayIntentBits.Guilds, 
		GatewayIntentBits.GuildMessages, 
		GatewayIntentBits.GuildMembers,
		GatewayIntentBits.DirectMessages,
	]
});

async function initializeDatabase() {
    try {
        await sequelize.authenticate();

        client.logger.info("Database connection established.");

        await sequelize.sync({ alter: true });

        client.logger.info("Database models synchronized.");
    } catch (error) {
        client.logger.error("Database initialization failed:", error);
        process.exit(1);
    }
}

async function main() {
	try {
		await initializeDatabase();

		client.logger.info("Database initialized");

		await client.login(process.env.DISCORD_TOKEN);

        startWebServer()
            .catch(client.logger.error);

        client.stores.get('commands').forEach((command) => {
            client.logger.debug(`Command ${command.name} is loaded!`);
        });

		client.logger.info('The bot started successfully!');
	} catch (error) {
		client.logger.fatal(error);
		await client.destroy();
		process.exit(1);
	}
}

void main();
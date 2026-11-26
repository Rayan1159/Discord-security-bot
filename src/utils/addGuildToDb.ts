import BotSettings from "../database/models/bot-settings";
import Guild from "../database/models/guild";
import type { Guild as GuildType } from "discord.js";

export default async function addGuildToDb(guild: GuildType) {
    const [createdGuild, guildCreated] = await Guild.findOrCreate({
        where: {
            server_id: guild.id
        },
        defaults: {
            server_id: guild.id,
            server_name: guild.name
        }
    })

    if (!guildCreated) {
        return false;
    }

    await registerBotSettings(createdGuild.server_id)
    return true;
}

async function registerBotSettings(server_id: string) {
    const [, created] = await BotSettings.findOrCreate({
        where: {
            server_id: server_id
        },
        defaults: {
            server_id: server_id,
            autoMode: false,
        }
    })

    return created;
}

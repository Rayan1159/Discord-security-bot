import { ChannelType, Colors, GuildChannel, type Guild, type Role, type TextChannel } from "discord.js";

import addGuildToDb from "./addGuildToDb";
import { VERIFICATION_CHANNEL_NAME, VERIFICATION_ROLE_NAME } from "./constants";

export interface SetupResult {
    role: Role;
    channel: TextChannel;
    channelsConfigured: number;
    channelsFailed: number;
}

export async function ensureVerificationRole(guild: Guild): Promise<Role> {
    const existing = guild.roles.cache.find(
        (role) => role.name === VERIFICATION_ROLE_NAME
    );
    if (existing) return existing;

    return guild.roles.create({
        name: VERIFICATION_ROLE_NAME,
        colors: {
            primaryColor: Colors.White,
        },
        permissions: []
    });
}

export async function ensureVerificationChannel(guild: Guild): Promise<TextChannel> {
    const existing = guild.channels.cache.find(
        (channel) =>
            channel.name === VERIFICATION_CHANNEL_NAME &&
            channel.type === ChannelType.GuildText
    ) as TextChannel | undefined;

    if (existing) {
        await existing.permissionOverwrites.edit(guild.roles.everyone, {
            ViewChannel: true
        });
        return existing;
    }

    return guild.channels.create({
        name: VERIFICATION_CHANNEL_NAME,
        type: ChannelType.GuildText,
        topic: "Verify yourself here with /verify."
    });
}

export async function configureChannelOverwrites(guild: Guild, role: Role) {
    let configured = 0;
    let failed = 0;

    for (const channel of guild.channels.cache.values()) {
        if (channel.name === VERIFICATION_CHANNEL_NAME) continue;
        if (!(channel instanceof GuildChannel)) continue;

        try {
            await channel.permissionOverwrites.edit(guild.roles.everyone, {
                ViewChannel: false
            });
            await channel.permissionOverwrites.edit(role, {
                ViewChannel: true
            });
            configured += 1;
        } catch {
            failed += 1;
        }
    }

    return {
        configured,
        failed
    };
}

export default async function setupGuild(guild: Guild): Promise<SetupResult> {
    await addGuildToDb(guild);

    const role = await ensureVerificationRole(guild);
    const channel = await ensureVerificationChannel(guild);
    const { configured, failed } = await configureChannelOverwrites(guild, role);

    return {
        role,
        channel,
        channelsConfigured: configured,
        channelsFailed: failed
    };
}

import { Listener } from "@sapphire/framework";
import { ChannelType, type GuildChannel } from "discord.js";

import { autoModeEnabled } from "../utils/BotSettings";
import { VERIFICATION_CHANNEL_NAME, VERIFICATION_ROLE_NAME } from "../utils/constants";

export class channelCreate extends Listener {
    public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      event: "channelCreate"
    });
  }

  public async run(channel: GuildChannel) {
    if (!channel.guild) return;
    if (channel.type !== ChannelType.GuildText) return;
    if (channel.name === VERIFICATION_CHANNEL_NAME) return;

    const enabled = await autoModeEnabled(channel.guild.id);
    if (!enabled) return;

    const role = channel.guild.roles.cache.find(
      (r) => r.name === VERIFICATION_ROLE_NAME
    );
    if (!role) return;

    await channel.permissionOverwrites.edit(channel.guild.roles.everyone, {
      ViewChannel: false
    });
    await channel.permissionOverwrites.edit(role, {
      ViewChannel: true
    });
  }
}

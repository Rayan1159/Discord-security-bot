import { Listener } from "@sapphire/framework";
import type { Guild } from "discord.js";

import setupGuild from "../utils/setupGuild";

export class guildCreate extends Listener {
    public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      event: "guildCreate"
    });
  }

  public async run(guild: Guild) {
    if (!guild) return;

    try {
      const result = await setupGuild(guild);
      console.log(
        `Guild ${guild.id} set up: role ${result.role.id}, channel ${result.channel.id}, ` +
        `${result.channelsConfigured} channels configured (${result.channelsFailed} failed)`
      );
    } catch (error) {
      console.error(`Failed to set up guild ${guild.id}:`, error);
    }
  }
}

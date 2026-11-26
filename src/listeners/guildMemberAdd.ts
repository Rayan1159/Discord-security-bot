import { Listener } from "@sapphire/framework";
import type { GuildMember } from "discord.js";

import isVerified from "../utils/isVerified";
import { VERIFICATION_ROLE_NAME } from "../utils/constants";

export class guildMemberAdd extends Listener {
  public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      event: "guildMemberAdd"
    });
  }

  public async run(member: GuildMember) {
    if (await isVerified(member.id, member.guild.id)) return;

    const role = member.guild.roles.cache.find(
      (r) => r.name === VERIFICATION_ROLE_NAME
    );

    if (!role) {
      console.error(`Verification role not found in guild ${member.guild.id}`);
      return;
    }

    try {
      await member.roles.add(role);
    } catch (error) {
      console.error(`Failed to assign verification role to ${member.id}:`, error);
    }
  }
}

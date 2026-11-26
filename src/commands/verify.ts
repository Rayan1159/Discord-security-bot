import { Command } from '@sapphire/framework'
import { container } from '@sapphire/framework';

import { MessageFlags } from 'discord.js';

import isVerified from '../utils/isVerified';
import { createVerificationSession } from '../utils/verificationSessions';
import { VERIFICATION_CHANNEL_NAME, VERIFICATION_ROLE_NAME } from '../utils/constants';

export class Verify extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options });
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand((builder) =>
      builder.setName('verify').setDescription('Verify your account')
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    if (!interaction.inGuild() || !interaction.guild) {
      return interaction.reply({
        content: 'This command can only be used inside a server.',
        flags: MessageFlags.Ephemeral
      });
    }

    if (interaction.channel?.name !== VERIFICATION_CHANNEL_NAME) {
      return interaction.reply({
        content: `You can only verify in the #${VERIFICATION_CHANNEL_NAME} channel.`,
        flags: MessageFlags.Ephemeral
      });
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    const role = member.roles.cache.find(role => role.name === VERIFICATION_ROLE_NAME)

    if (await isVerified(interaction.user.id, interaction.guild.id) && role === undefined) {
      return interaction.reply({
        content: 'You are already verified.',
        flags: MessageFlags.Ephemeral
      });
    }

    const token = createVerificationSession(interaction.user.id, interaction.guild.id);
    const baseUrl = process.env.BASE_URL || `http://localhost:${Number(process.env.EXPRESS_PORT) || 3000}`;

    return interaction.reply({
      content: `Complete the captcha to verify: ${baseUrl}/verify/${token}\nThis link expires in 10 minutes.`,
      flags: MessageFlags.Ephemeral
    });
  }
}

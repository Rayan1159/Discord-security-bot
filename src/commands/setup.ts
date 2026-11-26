import { Command } from '@sapphire/framework';
import { MessageFlags, PermissionFlagsBits } from 'discord.js';

import setupGuild from '../utils/setupGuild';

import { VERIFICATION_ROLE_NAME } from '../utils/constants';

export class Setup extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options });
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('setup')
        .setDescription('Set up server verification (role, channel and permissions)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    if (interaction.guild === null) {
      return interaction.reply({
        content: 'This command can only be used inside a server.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      const result = await setupGuild(interaction.guild);

      return interaction.editReply(
        `Setup complete!\n` +
        `- Role: <@&${result.role.id}>\n` +
        `- Channel: <#${result.channel.id}>\n` +
        `- Channels configured: ${result.channelsConfigured}` +
        (result.channelsFailed > 0
          ? `\n- Failed to configure ${result.channelsFailed} channel(s), check my permissions.`
          : '')
      );
    } catch (error) {
      this.container.logger.error('Setup failed:', error);
      return interaction.editReply(
        'Setup failed. Make sure I have the Manage Roles and Manage Channels permissions.'
      );
    }
  }
}

import { Command } from '@sapphire/framework';
import { MessageFlags } from 'discord.js';
import { toggleAutoMode } from '../utils/BotSettings';

export class Secure extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options });
  }

  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('secure')
        .setDescription('The base command of securitybot')
        .addBooleanOption((option) => (
            option
                .setName("auto-mode")
                .setDescription("Makes configuring created channels automatic")
                .setRequired(true)
        )
    ));
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    if (interaction.guild === null) {
      return interaction.reply({
        content: "This command can only be used inside a server.",
        flags: MessageFlags.Ephemeral
      });
    }

    const autoModeOption = interaction.options.getBoolean("auto-mode", true);

    const { status } = await toggleAutoMode(
      interaction.guild.id, 
      autoModeOption
    );

    switch (status) {
      case "server not registered":
        return interaction.reply({
          content: "This server is not registered on the bot"
        })
      case "same value":
        return interaction.reply({
          content: `Auto mode already set to ${autoModeOption}`
        })
      case "something went wrong":
        return interaction.reply({
          content: "Something went wrong while updating auto mode"
        })
      case "updated":
        return interaction.reply({
          content: `Auto mode is set to ${autoModeOption}`
        })
    }
  }
}

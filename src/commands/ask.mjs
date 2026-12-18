import { safeSerialize } from "@eliware/common";
import getRequestContext from "../interaction/request/context.mjs";
import getRequestQuery from "../interaction/request/query.mjs";
import buildConversationInput from "../conversation/input.mjs";
import requestAnswer from "../openai/request.mjs";
import parseResponse from "../response/parsing.mjs";
import deliverResponse from "../response/delivery.mjs";
import safetyMessage from "../response/safety-message.mjs";
import extractViolations from "../response/violations.mjs";

export default async function ({ client, log, msg, openai }, interaction) {
  log.debug("ask Request");
  if (!getRequestQuery(interaction))
    return interaction.reply({ content: msg("help", "Please provide a query."), flags: 1 << 6 });

  let deferred = false;
  try {
    await interaction.deferReply();
    deferred = true;
  } catch (error) {
    log.debug("deferReply failed", { error: safeSerialize(error) });
  }

  try {
    const context = await getRequestContext({ client, interaction, log });
    const input = await buildConversationInput({
      client,
      interaction,
      channelId: context.channelId,
      query: context.query,
      locale: context.locale,
      log,
    });
    const response = await requestAnswer(openai, input);
    const { replyText, images } = parseResponse(response);
    await deliverResponse(interaction, replyText, images, deferred, log);
  } catch (error) {
    log.error("ask handler error", { error: safeSerialize(error), stack: error?.stack });
    const violations = extractViolations(error);
    const message = safetyMessage(violations);
    try {
      if (deferred) await interaction.editReply({ content: message, flags: 1 << 6 });
      else await interaction.reply({ content: message, flags: 1 << 6 });
    } catch (replyError) {
      log.error("failed to send error response", { error: safeSerialize(replyError) });
    }
  }
}

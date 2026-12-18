export default function getRequestQuery(interaction) {
  return interaction.options?.getString?.("query") || interaction.data?.options?.[0]?.value;
}

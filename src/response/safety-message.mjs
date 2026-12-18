export default function safetyMessage(violations = []) {
  return violations.length
    ? `I can't help with that request because it appears to violate content policy (${violations.join(", ")}). Please try a different request or rephrase.`
    : `I could not complete that request. Please try again.`;
}

import { jest } from "@jest/globals";
import defaultSplit from "../src/response/splitting.mjs";

export default function mockDiscordSplitter() {
  jest.unstable_mockModule("@eliware/discord", () => ({ splitMsg: defaultSplit }));
}

import getRequestQuery from "../../../src/interaction/request/query.mjs";

test("reads the query from Discord options or message data", () => {
  expect(getRequestQuery({ options: { getString: () => "slash" } })).toBe("slash");
  expect(getRequestQuery({ data: { options: [{ value: "message" }] } })).toBe("message");
  expect(getRequestQuery({})).toBeUndefined();
});

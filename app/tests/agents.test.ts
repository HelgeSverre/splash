import { test } from "node:test";
import { strict as assert } from "node:assert";
import { handshakeFailure } from "../src/lib/agents.ts";

test("a passed handshake has no failure", () => {
  assert.equal(handshakeFailure({ ok: true, error: null, failure: null }), null);
});

test("the parts the backend kept are used as they are", () => {
  const failure = { auth_required: true, code: -32000, message: "Run `pool login`.", stderr: null };
  assert.deepEqual(handshakeFailure({ ok: false, error: "Authentication required: {…}", failure }), {
    authRequired: true,
    message: "Run `pool login`.",
    raw: "Authentication required: {…}",
  });
  assert.equal(handshakeFailure({ ok: false, error: "Internal error", failure: { ...failure, auth_required: false, code: -32603, message: "Internal error" } })?.authRequired, false);
});

test("a check saved before the parts were kept is read from its text", () => {
  const saved = 'Authentication required: {\n  "message": "Please run `autohand login` in your \\"terminal\\", then try again."\n}\nError handling request { … }';
  assert.deepEqual(handshakeFailure({ ok: false, error: saved }), {
    authRequired: true,
    message: 'Please run `autohand login` in your "terminal", then try again.',
    raw: saved,
  });
  assert.equal(handshakeFailure({ ok: false, error: "Authentication required" })?.message, "The agent asks you to sign in.");
  assert.deepEqual(handshakeFailure({ ok: false, error: "Incoming transport closed: {}\nsh: amp-acp: command not found" }), {
    authRequired: false,
    message: "Incoming transport closed: {}",
    raw: "Incoming transport closed: {}\nsh: amp-acp: command not found",
  });
  assert.deepEqual(handshakeFailure({ ok: false, error: null }), { authRequired: false, message: "", raw: "" });
});

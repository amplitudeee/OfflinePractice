const test = require("node:test");
const assert = require("node:assert/strict");

const P = require("./profiles.js");

const fakeStorage = (initial = {}) => {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
};
const profile = (id, act = 1) => ({ id, name: id, classId: "sorceress", skills: [{ id: "spark", role: "primary" }], weapon: "wand", defences: ["energyShield"], act, level: null });

test("empty or broken storage gives an empty state, never throws", () => {
  assert.deepEqual(P.loadState(fakeStorage()), P.emptyState());
  assert.deepEqual(P.loadState(fakeStorage({ [P.STORAGE_KEY]: "{not json" })), P.emptyState());
  assert.deepEqual(P.loadState(null), P.emptyState());
  assert.deepEqual(P.loadState(fakeStorage({ [P.STORAGE_KEY]: JSON.stringify({ version: 99, profiles: [] }) })), P.emptyState());
});

test("save then load round-trips several characters", () => {
  const storage = fakeStorage();
  let s = P.upsertProfile(P.emptyState(), profile("a"));
  s = P.upsertProfile(s, profile("b"));
  assert.ok(P.saveState(storage, s));
  const loaded = P.loadState(storage);
  assert.equal(loaded.profiles.length, 2);
  assert.equal(loaded.activeId, "b");
});

test("invalid profiles are dropped and a missing active id falls back", () => {
  const raw = { version: 1, activeId: "gone", profiles: [profile("a"), { id: "bad" }] };
  const loaded = P.loadState(fakeStorage({ [P.STORAGE_KEY]: JSON.stringify(raw) }));
  assert.deepEqual(loaded.profiles.map((p) => p.id), ["a"]);
  assert.equal(loaded.activeId, "a");
});

test("upsert replaces an existing profile; changes never mutate the old state", () => {
  const s1 = P.upsertProfile(P.emptyState(), profile("a"));
  const s2 = P.upsertProfile(s1, { ...profile("a"), name: "renamed" });
  assert.equal(s2.profiles.length, 1);
  assert.equal(s2.profiles[0].name, "renamed");
  assert.equal(s1.profiles[0].name, "a");
});

test("deleting the active character activates another one", () => {
  let s = P.upsertProfile(P.upsertProfile(P.emptyState(), profile("a")), profile("b"));
  s = P.deleteProfile(s, "b");
  assert.equal(s.activeId, "a");
  s = P.deleteProfile(s, "a");
  assert.equal(s.activeId, null);
  assert.equal(P.getActive(s), null);
});

test("moving to a later act asks about the main skill; going back doesn't", () => {
  const s = P.upsertProfile(P.emptyState(), profile("a", 2));
  assert.equal(P.setAct(s, "a", 3).remind, true);
  assert.equal(P.setAct(s, "a", 1).remind, false);
  assert.equal(P.setAct(s, "a", 3).state.profiles[0].act, 3);
});

test("saveState reports failure instead of throwing", () => {
  const full = { getItem: () => null, setItem: () => { throw new Error("QuotaExceeded"); } };
  assert.equal(P.saveState(full, P.emptyState()), false);
});

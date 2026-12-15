(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.PoeProfiles = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /*
   * Saved characters (decision: multiple profiles, localStorage, no accounts).
   * Pure functions: every change returns a NEW state object, and only
   * loadState / saveState touch storage. Pass any object with getItem/setItem
   * (window.localStorage in the browser, a fake in tests).
   *
   * state = { version: 1, activeId: string|null, profiles: [profile, ...] }
   * profile = { id, name, classId, skills: [{ id, role }], weapon, defences: [], act, level }
   */
  const STORAGE_KEY = "poe2-helper.characters";
  const VERSION = 1;

  const emptyState = () => ({ version: VERSION, activeId: null, profiles: [] });

  function isValidProfile(p) {
    return (
      p && typeof p.id === "string" && typeof p.classId === "string" &&
      Array.isArray(p.skills) && p.skills.length > 0 && Array.isArray(p.defences)
    );
  }

  // Never throws: broken or missing data gives an empty state, so a bad save
  // can't lock someone out of the app.
  function loadState(storage) {
    try {
      const raw = storage && storage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      const data = JSON.parse(raw);
      if (!data || data.version !== VERSION || !Array.isArray(data.profiles)) return emptyState();
      const profiles = data.profiles.filter(isValidProfile);
      const activeId = profiles.some((p) => p.id === data.activeId) ? data.activeId : profiles[0]?.id || null;
      return { version: VERSION, activeId, profiles };
    } catch {
      return emptyState();
    }
  }

  // Returns false when storage is unavailable (private browsing, full disk).
  function saveState(storage, state) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  const getActive = (state) => state.profiles.find((p) => p.id === state.activeId) || null;

  // Add a new profile or replace the one with the same id; it becomes active.
  function upsertProfile(state, profile) {
    const exists = state.profiles.some((p) => p.id === profile.id);
    const profiles = exists
      ? state.profiles.map((p) => (p.id === profile.id ? profile : p))
      : [...state.profiles, profile];
    return { ...state, profiles, activeId: profile.id };
  }

  function deleteProfile(state, id) {
    const profiles = state.profiles.filter((p) => p.id !== id);
    const activeId = state.activeId === id ? profiles[0]?.id || null : state.activeId;
    return { ...state, profiles, activeId };
  }

  function setActive(state, id) {
    return state.profiles.some((p) => p.id === id) ? { ...state, activeId: id } : state;
  }

  // Change one profile's fields (act, level, defences…).
  function updateProfile(state, id, changes) {
    return { ...state, profiles: state.profiles.map((p) => (p.id === id ? { ...p, ...changes } : p)) };
  }

  // Decision: when the act goes UP, show a dismissible "changed your main
  // skill?" reminder. → { state, remind }
  function setAct(state, id, act) {
    const before = state.profiles.find((p) => p.id === id);
    return { state: updateProfile(state, id, { act }), remind: Boolean(before && act > before.act) };
  }

  return {
    STORAGE_KEY, VERSION, emptyState, loadState, saveState, getActive,
    upsertProfile, deleteProfile, setActive, updateProfile, setAct,
  };
});

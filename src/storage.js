'use strict';
// Persistence with an injected backend (browser: localStorage; tests: a fake).
// Nothing here fails silently: every result says whether it worked and why not.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TodoStorage = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const VERSION = 1;
  const DEFAULT_KEY = 'todo-lab-v1';

  function serialize(state) {
    return JSON.stringify({ version: VERSION, todos: state.todos });
  }

  function validTodo(t) {
    return (
      t && typeof t === 'object' && typeof t.id === 'string' && t.id !== '' &&
      typeof t.text === 'string' && typeof t.done === 'boolean'
    );
  }

  // Returns { ok, state, reason }. ok=false means the text was NOT a valid saved state.
  function deserialize(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return { ok: false, state: { todos: [] }, reason: 'corrupt: not valid JSON' };
    }
    if (!data || data.version !== VERSION || !Array.isArray(data.todos) || !data.todos.every(validTodo)) {
      return { ok: false, state: { todos: [] }, reason: 'corrupt: unexpected shape or version' };
    }
    const ids = new Set(data.todos.map((t) => t.id));
    if (ids.size !== data.todos.length) {
      return { ok: false, state: { todos: [] }, reason: 'corrupt: duplicate ids' };
    }
    return { ok: true, state: { todos: data.todos.map((t) => ({ id: t.id, text: t.text, done: t.done })) }, reason: '' };
  }

  function createStore(backend, key) {
    const k = key || DEFAULT_KEY;
    return {
      load() {
        let raw;
        try {
          raw = backend.getItem(k);
        } catch (e) {
          return { ok: false, state: { todos: [] }, reason: 'read failed: ' + e.message };
        }
        if (raw === null || raw === undefined) return { ok: true, state: { todos: [] }, reason: 'empty: nothing saved yet' };
        return deserialize(raw);
      },
      save(state) {
        try {
          backend.setItem(k, serialize(state));
          return { ok: true, reason: '' };
        } catch (e) {
          return { ok: false, reason: 'write failed: ' + e.message };
        }
      },
    };
  }

  return { VERSION, DEFAULT_KEY, serialize, deserialize, createStore };
});

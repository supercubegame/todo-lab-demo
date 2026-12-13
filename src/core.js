'use strict';
// Pure todo core: no I/O, no clock, no randomness. Callers pass ids in.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TodoCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function emptyState() {
    return { todos: [] };
  }

  function addTodo(state, id, text) {
    if (typeof id !== 'string' || id === '') throw new TypeError('id must be a non-empty string');
    if (state.todos.some((t) => t.id === id)) throw new Error('duplicate id: ' + id);
    const clean = String(text == null ? '' : text).trim();
    if (clean === '') return state; // nothing to add: same state back
    return { todos: state.todos.concat([{ id: id, text: clean, done: false }]) };
  }

  function toggleTodo(state, id) {
    if (!state.todos.some((t) => t.id === id)) return state;
    return {
      todos: state.todos.map((t) => (t.id === id ? { id: t.id, text: t.text, done: !t.done } : t)),
    };
  }

  function editTodo(state, id, text) {
    const clean = String(text == null ? '' : text).trim();
    if (clean === '') return state;
    const target = state.todos.find((t) => t.id === id);
    if (!target || target.text === clean) return state;
    return {
      todos: state.todos.map((t) => (t.id === id ? { id: t.id, text: clean, done: t.done } : t)),
    };
  }

  function deleteTodo(state, id) {
    if (!state.todos.some((t) => t.id === id)) return state;
    return { todos: state.todos.filter((t) => t.id !== id) };
  }

  function clearCompleted(state) {
    if (!state.todos.some((t) => t.done)) return state;
    return { todos: state.todos.filter((t) => !t.done) };
  }

  return { emptyState, addTodo, toggleTodo, editTodo, deleteTodo, clearCompleted };
});

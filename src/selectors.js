'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TodoSelectors = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const FILTERS = ['all', 'active', 'done'];

  function filterTodos(state, name) {
    if (FILTERS.indexOf(name) === -1) {
      throw new RangeError('unknown filter: ' + String(name) + ' (use one of ' + FILTERS.join(', ') + ')');
    }
    if (name === 'all') return state.todos;
    const wantDone = name === 'done';
    return state.todos.filter((t) => t.done === wantDone);
  }

  function counts(state) {
    const done = state.todos.filter((t) => t.done).length;
    return { total: state.todos.length, active: state.todos.length - done, done: done };
  }

  return { FILTERS, filterTodos, counts };
});

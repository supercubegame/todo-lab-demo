'use strict';
// Undo/redo as a stack of immutable states. Pure functions only.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TodoHistory = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const LIMIT = 100;

  function createHistory(state) {
    return { past: [], present: state, future: [] };
  }

  // nextState === present means "nothing changed": no history entry is made.
  function apply(history, nextState) {
    if (nextState === history.present) return history;
    const past = history.past.concat([history.present]);
    return {
      past: past.length > LIMIT ? past.slice(past.length - LIMIT) : past,
      present: nextState,
      future: [],
    };
  }

  function canUndo(history) {
    return history.past.length > 0;
  }

  function canRedo(history) {
    return history.future.length > 0;
  }

  function undo(history) {
    if (!canUndo(history)) return history;
    const previous = history.past[history.past.length - 1];
    return {
      past: history.past.slice(0, -1),
      present: previous,
      future: [history.present].concat(history.future),
    };
  }

  function redo(history) {
    if (!canRedo(history)) return history;
    const [next, ...rest] = history.future;
    return { past: history.past.concat([history.present]), present: next, future: rest };
  }

  return { LIMIT, createHistory, apply, undo, redo, canUndo, canRedo };
});

'use strict';
// Rendering is a pure function: (state, filter, opts) -> HTML string.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(typeof require === 'function' ? require('./selectors.js') : root.TodoSelectors);
  else root.TodoUI = factory(root.TodoSelectors);
})(typeof self !== 'undefined' ? self : this, function (selectors) {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const LABELS = { all: 'All', active: 'Active', done: 'Done' };

  function renderItem(t) {
    const id = escapeHtml(t.id);
    return (
      '<li class="todo' + (t.done ? ' is-done' : '') + '" data-id="' + id + '">' +
      '<input type="checkbox" data-action="toggle" data-id="' + id + '"' + (t.done ? ' checked' : '') + ' aria-label="Toggle ' + escapeHtml(t.text) + '">' +
      '<span class="text">' + escapeHtml(t.text) + '</span>' +
      '<button type="button" data-action="edit" data-id="' + id + '" aria-label="Edit">Edit</button>' +
      '<button type="button" data-action="delete" data-id="' + id + '" aria-label="Delete">Delete</button>' +
      '</li>'
    );
  }

  function render(state, filter, opts) {
    const o = opts || {};
    const c = selectors.counts(state);
    const visible = selectors.filterTodos(state, filter);
    const tabs = selectors.FILTERS.map(function (f) {
      return (
        '<button type="button" data-action="filter" data-filter="' + f + '"' +
        (f === filter ? ' aria-current="true" class="is-current"' : '') + '>' + LABELS[f] + '</button>'
      );
    }).join('');
    const list = visible.length
      ? '<ul class="todos">' + visible.map(renderItem).join('') + '</ul>'
      : '<p class="empty">' + (c.total === 0 ? 'Nothing to do yet. Add your first todo above.' : 'No todos in this view.') + '</p>';
    return (
      (o.notice ? '<p class="notice" role="alert">' + escapeHtml(o.notice) + '</p>' : '') +
      '<form class="add" data-action="add"><input name="text" type="text" placeholder="What needs doing?" aria-label="New todo" autocomplete="off"><button type="submit">Add</button></form>' +
      '<nav class="filters">' + tabs + '</nav>' +
      list +
      '<footer class="bar"><span class="counts">' + c.active + ' active, ' + c.done + ' done, ' + c.total + ' total</span>' +
      '<button type="button" data-action="undo"' + (o.canUndo ? '' : ' disabled') + '>Undo</button>' +
      '<button type="button" data-action="redo"' + (o.canRedo ? '' : ' disabled') + '>Redo</button>' +
      '<button type="button" data-action="clear"' + (c.done ? '' : ' disabled') + '>Clear done</button></footer>'
    );
  }

  return { escapeHtml, render };
});

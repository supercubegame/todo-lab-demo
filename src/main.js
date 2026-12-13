'use strict';
// Browser wiring only. All logic lives in the pure modules loaded before this file.
(function () {
  var Core = window.TodoCore;
  var Hist = window.TodoHistory;
  var Storage = window.TodoStorage;
  var UI = window.TodoUI;

  var app = document.getElementById('app');
  var store = Storage.createStore(window.localStorage);
  var loaded = store.load();
  var history = Hist.createHistory(loaded.state);
  var filter = 'all';
  var notice = loaded.ok ? '' : 'Saved todos could not be read (' + loaded.reason + '). Starting empty.';
  var counter = 0;

  function newId() {
    counter += 1;
    return 't' + Date.now().toString(36) + '-' + counter;
  }

  function draw() {
    app.innerHTML = UI.render(history.present, filter, {
      canUndo: Hist.canUndo(history),
      canRedo: Hist.canRedo(history),
      notice: notice,
    });
  }

  function persist() {
    var r = store.save(history.present);
    notice = r.ok ? '' : 'Could not save your todos (' + r.reason + '). Changes may be lost on reload.';
  }

  function update(next) {
    history = next;
    persist();
    draw();
  }

  app.addEventListener('submit', function (e) {
    if (e.target.getAttribute('data-action') !== 'add') return;
    e.preventDefault();
    var input = e.target.elements.text;
    update(Hist.apply(history, Core.addTodo(history.present, newId(), input.value)));
  });

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el || el.tagName === 'FORM') return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    if (action === 'toggle') update(Hist.apply(history, Core.toggleTodo(history.present, id)));
    else if (action === 'delete') update(Hist.apply(history, Core.deleteTodo(history.present, id)));
    else if (action === 'edit') {
      var current = history.present.todos.filter(function (t) { return t.id === id; })[0];
      var text = window.prompt('Edit todo', current ? current.text : '');
      if (text !== null) update(Hist.apply(history, Core.editTodo(history.present, id, text)));
    } else if (action === 'clear') update(Hist.apply(history, Core.clearCompleted(history.present)));
    else if (action === 'undo') update(Hist.undo(history));
    else if (action === 'redo') update(Hist.redo(history));
    else if (action === 'filter') {
      filter = el.getAttribute('data-filter');
      draw();
    }
  });

  draw();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* app works without it */ });
  }
})();

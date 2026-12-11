/*
 * Mots Chute Libre — menus navigables au joystick (et à la souris).
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  /**
   * @param {HTMLElement} el   conteneur
   * @param {Array} items      [{ label, sub, badge, disabled, onSelect }]
   * @param {object} opts      { cols: nombre de colonnes (1 = vertical), onBack }
   */
  function Menu(el, items, opts) {
    this.el = el;
    this.items = items;
    this.opts = opts || {};
    this.cols = this.opts.cols || items.length;
    this.index = 0;
    for (var i = 0; i < items.length; i++) { if (!items[i].disabled) { this.index = i; break; } }
    this.render();
  }

  Menu.prototype.render = function () {
    var self = this;
    this.el.innerHTML = '';
    this.el.style.setProperty('--cols', this.cols);
    this.items.forEach(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-item' + (it.disabled ? ' disabled' : '') + (it.className ? ' ' + it.className : '');
      b.innerHTML =
        (it.icon ? '<span class="mi-icon">' + it.icon + '</span>' : '') +
        '<span class="mi-label">' + it.label + '</span>' +
        (it.sub ? '<span class="mi-sub">' + it.sub + '</span>' : '') +
        (it.badge ? '<span class="mi-badge">' + it.badge + '</span>' : '');
      b.addEventListener('mouseenter', function () { self.focus(i); });
      b.addEventListener('click', function () { self.focus(i); self.select(); });
      self.el.appendChild(b);
    });
    this.focus(this.index, true);
  };

  Menu.prototype.focus = function (i, silent) {
    if (i < 0 || i >= this.items.length) return;
    if (i !== this.index && !silent && VB.Sound) VB.Sound.move();
    this.index = i;
    var children = this.el.children;
    for (var k = 0; k < children.length; k++) children[k].classList.toggle('focused', k === i);
  };

  Menu.prototype.select = function () {
    var it = this.items[this.index];
    if (!it) return;
    if (it.disabled) {
      if (it.onDisabled) it.onDisabled();
      if (VB.Sound) VB.Sound.back();
      return;
    }
    if (VB.Sound) VB.Sound.select();
    if (it.onSelect) it.onSelect();
  };

  Menu.prototype.handle = function (action) {
    var n = this.items.length, c = this.cols;
    switch (action) {
      case 'left': this.focus((this.index - 1 + n) % n); return true;
      case 'right': this.focus((this.index + 1) % n); return true;
      case 'up': this.focus(c >= n ? (this.index - 1 + n) % n : (this.index - c + n) % n); return true;
      case 'down': this.focus(c >= n ? (this.index + 1) % n : (this.index + c) % n); return true;
      case 'a': case 'c': case 'start': this.select(); return true;
      case 'b':
        if (this.opts.onBack) { if (VB.Sound) VB.Sound.back(); this.opts.onBack(); }
        return true;
    }
    return false;
  };

  VB.Menu = Menu;
})(typeof window !== 'undefined' ? window : globalThis);

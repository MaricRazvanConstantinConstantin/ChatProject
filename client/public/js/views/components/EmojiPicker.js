const DEFAULT_SET = [
  '😀',
  '😁',
  '😂',
  '🤣',
  '😊',
  '😍',
  '😘',
  '😎',
  '🤩',
  '😇',
  '🙂',
  '😉',
  '🤗',
  '🤔',
  '😴',
  '😅',
  '😭',
  '😡',
  '👍',
  '👎',
  '👏',
  '🙏',
  '🔥',
  '🎉',
  '💯',
  '💡',
  '❗',
  '❓',
  '❤️',
  '🧡',
  '💛',
  '💚',
  '💙',
  '💜',
  '🖤',
  '🤍',
  '🤎',
];

export class EmojiPicker {
  constructor({ mountTarget, themeService, onSelect }) {
    this.host = mountTarget;
    this.theme = themeService;
    this.onSelect = onSelect;
    this.panel = null;
    this._outside = this._outside.bind(this);
    this._esc = this._esc.bind(this);
    this._reposition = this._reposition.bind(this);
  }

  open() {
    if (this.panel) {
      this.close();
      return;
    }

    const T = this.theme.getTheme();
    const panel = document.createElement('div');
    panel.id = 'emoji-popover';
    panel.className = `absolute z-50 w-64 rounded-xl shadow-lg border ${T.sidebarBorder} ${T.headerBg} p-2`;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Emoji picker');

    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-2';

    const label2 = document.createElement('div');
    label2.className = `text-xs ${T.subtleText} px-1`;
    label2.textContent = 'Emojis';
    wrap.appendChild(label2);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-8 gap-1';
    DEFAULT_SET.forEach((e) => grid.appendChild(this.#buttonFor(e)));
    wrap.appendChild(grid);

    panel.appendChild(wrap);
    document.body.appendChild(panel);
    this.panel = panel;

    this._reposition();

    window.addEventListener('scroll', this._reposition, true);
    window.addEventListener('resize', this._reposition, true);

    setTimeout(() => {
      document.addEventListener('click', this._outside, true);
      document.addEventListener('keydown', this._esc, true);
    }, 0);
  }

  close() {
    if (!this.panel) return;
    document.removeEventListener('click', this._outside, true);
    document.removeEventListener('keydown', this._esc, true);
    window.removeEventListener('scroll', this._reposition, true);
    window.removeEventListener('resize', this._reposition, true);
    this.panel.remove();
    this.panel = null;
  }

  _outside(e) {
    if (!this.panel) return;
    if (e.target === this.host || this.host.contains(e.target)) return;
    if (!this.panel.contains(e.target)) this.close();
  }

  _esc(e) {
    if (e.key === 'Escape') this.close();
  }

  _reposition() {
    if (!this.panel) return;
    const hostRect = this.host.getBoundingClientRect();
    const panelRect = this.panel.getBoundingClientRect();
    const gap = 8;
    const vw = window.innerWidth,
      vh = window.innerHeight;
    const sx = window.scrollX,
      sy = window.scrollY;

    let top = hostRect.top + sy - panelRect.height - gap;
    let left = hostRect.left + sx;

    left = Math.min(Math.max(left, sx + 8), sx + vw - panelRect.width - 8);

    const fitsAbove = hostRect.top >= panelRect.height + gap;
    const fitsBelow = vh - hostRect.bottom >= panelRect.height + gap;
    if (!fitsAbove && fitsBelow) {
      top = hostRect.bottom + sy + gap;
    }

    this.panel.style.position = 'absolute';
    this.panel.style.top = `${top}px`;
    this.panel.style.left = `${left}px`;
  }

  #buttonFor(emoji) {
    const T = this.theme.getTheme();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-8 h-8 rounded-lg hover:bg-black/5 text-xl leading-8 text-center ${T.strongText}`;
    btn.textContent = emoji;

    btn.addEventListener('mousedown', (e) => e.preventDefault());

    btn.addEventListener('click', () => {
      this.onSelect?.(emoji);
    });

    return btn;
  }
}

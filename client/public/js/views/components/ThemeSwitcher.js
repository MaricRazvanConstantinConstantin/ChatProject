export class ThemeSwitcher {
  #el;
  #bus;
  #theme;
  constructor({ mountEl, bus, themeService }) {
    this.#el = mountEl;
    this.#bus = bus;
    this.#theme = themeService;
  }
  mount() {
    const all = this.#theme.getAll();
    const current = this.#theme.getTheme();
    const sel = document.createElement('select');
    sel.className = 'border border-slate-300 rounded p-1 text-sm';
    all.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.key;
      opt.textContent = t.name;
      if (t.key === current.key) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => this.#theme.setTheme(sel.value));
    this.#el.innerHTML = '';
    this.#el.appendChild(sel);

    this.#bus.on('theme:changed', ({ key }) => {
      if (sel.value !== key) sel.value = key;
    });
  }
}

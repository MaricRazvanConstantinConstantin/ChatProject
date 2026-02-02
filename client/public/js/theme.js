export const Themes = {
  nord: {
    key: 'nord',
    name: 'Nord Mist',
    appBg: 'bg-slate-50',
    sidebarBg: 'bg-white',
    sidebarBorder: 'border-slate-200',
    headerBg: 'bg-white',
    headerBorder: 'border-slate-200',
    primaryBtn: 'bg-sky-600 hover:bg-sky-700 text-white',
    badge: 'bg-cyan-500 text-white',
    sentBubble: 'bg-sky-600 text-white',
    recvBubble: 'bg-white text-slate-900 border border-slate-200',
    subtleText: 'text-slate-500',
    strongText: 'text-slate-900',
  },
  mulberry: {
    key: 'mulberry',
    name: 'Mulberry Bloom',
    appBg: 'bg-rose-50',
    sidebarBg: 'bg-white',
    sidebarBorder: 'border-rose-100',
    headerBg: 'bg-white',
    headerBorder: 'border-rose-200',
    primaryBtn: 'bg-fuchsia-600 hover:bg-fuchsia-700 text-white',
    badge: 'bg-rose-500 text-white',
    sentBubble: 'bg-fuchsia-600 text-white',
    recvBubble: 'bg-white text-stone-900 border border-stone-200',
    subtleText: 'text-stone-500',
    strongText: 'text-stone-900',
  },
  forest: {
    key: 'forest',
    name: 'Forest Night',
    appBg: 'bg-zinc-50',
    sidebarBg: 'bg-white',
    sidebarBorder: 'border-zinc-200',
    headerBg: 'bg-white',
    headerBorder: 'border-zinc-200',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    badge: 'bg-teal-500 text-white',
    sentBubble: 'bg-emerald-600 text-white',
    recvBubble: 'bg-white text-zinc-900 border border-zinc-200',
    subtleText: 'text-zinc-500',
    strongText: 'text-zinc-900',
  },
  midnight: {
    key: 'midnight',
    name: 'Midnight Indigo',
    appBg: 'bg-neutral-50',
    sidebarBg: 'bg-white',
    sidebarBorder: 'border-neutral-200',
    headerBg: 'bg-white',
    headerBorder: 'border-neutral-200',
    primaryBtn: 'bg-indigo-700 hover:bg-indigo-800 text-white',
    badge: 'bg-violet-500 text-white',
    sentBubble: 'bg-indigo-700 text-white',
    recvBubble: 'bg-white text-neutral-900 border border-neutral-200',
    subtleText: 'text-neutral-500',
    strongText: 'text-neutral-900',
  },
};

const THEME_KEY = 'chat.themeKey';

export class ThemeService {
  #bus;
  #theme = Themes.forest;
  constructor(bus) {
    this.#bus = bus;
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && Themes[saved]) this.#theme = Themes[saved];
  }
  getTheme() {
    return this.#theme;
  }
  getAll() {
    return Object.values(Themes);
  }
  setTheme(key) {
    if (!Themes[key]) return;
    this.#theme = Themes[key];
    localStorage.setItem(THEME_KEY, key);
    this.#bus.emit('theme:changed', { key, theme: this.#theme });
  }
}

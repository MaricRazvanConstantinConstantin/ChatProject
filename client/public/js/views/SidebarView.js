export class SidebarView {
  #bus;
  #appView;
  #theme;
  #users = [];
  #conversations = [];
  #activeUserId = null;
  #unsubs = [];
  constructor({ bus, appView, themeService }) {
    this.#bus = bus;
    this.#appView = appView;
    this.#theme = themeService;
  }

  mount() {
    this.#renderUserSwitch();
    this.#renderConversations();
    this.#unsubs.push(
      this.#bus.on('users:updated', (p) => {
        this.#users = p.users;
        this.#renderUserSwitch();
        this.#renderConversations();
      }),
      this.#bus.on('activeUser:changed', ({ userId }) => {
        this.#activeUserId = userId;
        this.#renderUserSwitch();
      }),
      this.#bus.on('conversations:updated', (p) => {
        this.#conversations = p.conversations;
        this.#renderConversations();
      }),
      this.#bus.on('theme:changed', () => {
        this.#renderUserSwitch();
        this.#renderConversations();
      }),
    );
  }
  destroy() {
    this.#unsubs.forEach((off) => off?.());
    this.#unsubs = [];
  }

  #renderUserSwitch() {
    const container = this.#appView.userSwitchContainer;
    if (!container) return;
    const T = this.#theme.getTheme();
    container.innerHTML = '';
    const label = document.createElement('label');
    label.className = `text-sm ${T.subtleText}`;
    label.textContent = 'Active user:';
    const sel = document.createElement('select');
    sel.className = 'border border-slate-300 rounded p-1';
    this.#users.forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = u.name;
      if (u.id === this.#activeUserId) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () =>
      this.#bus.emit('ui:activeUserSwitched', { userId: sel.value }),
    );
    container.appendChild(label);
    container.appendChild(sel);
  }

  #renderConversations() {
    const el = this.#appView.conversationsEl;
    if (!el) return;
    const T = this.#theme.getTheme();
    el.innerHTML = '';
    this.#conversations.forEach((c) => {
      const name = c.isGroup
        ? c.title
        : (() => {
            const other = c.participants.find((p) => p !== this.#activeUserId);
            return this.#users.find((u) => u.id === other)?.name || 'Chat';
          })();
      const unread = c.unreadByUser?.[this.#activeUserId] || 0;
      const row = document.createElement('button');
      row.className =
        'w-full text-left px-3 py-2 hover:bg-black/5 border-b border-slate-100';
      row.innerHTML = `
        <div class="flex justify-between items-center">
          <div class="font-medium ${T.strongText}">${name}</div>
          ${unread > 0 ? `<span class="text-xs ${T.badge} rounded-full px-2 py-0.5">${unread}</span>` : ''}
        </div>`;
      row.addEventListener('click', () =>
        this.#bus.emit('ui:conversationSelected', { conversationId: c.id }),
      );
      el.appendChild(row);
    });
  }
}

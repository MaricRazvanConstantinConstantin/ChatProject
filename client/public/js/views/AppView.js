export class AppView {
  constructor(root, { themeService, bus }) {
    this.root = root;
    this.theme = themeService;
    this.bus = bus;
    this._els = {};
    this._off = null;
  }

  mount() {
    this._ensureAncestorsAreScrollableSafe();

    this._renderShell();
    this._applyThemeClasses();

    this._off = this.bus.on('theme:changed', () => this._applyThemeClasses());
  }

  destroy() {
    this._off?.();
  }

  _renderShell() {
    this.root.innerHTML = `
      <aside class="w-80 border-r flex flex-col min-h-0" id="sidebar">
        <div id="user-switch" class="p-3 border-b flex items-center justify-between gap-2">
          <div id="user-switch-left" class="flex items-center gap-2"></div>
          <div id="theme-switcher"></div>
        </div>
        <div id="conversations" class="flex-1 overflow-y-auto min-h-0"></div>
      </aside>
      <main class="flex-1 flex flex-col min-h-0" id="chat-main">
        <header id="chat-header" class="h-14 flex items-center px-4 border-b"></header>
        <section id="messages"
          class="flex flex-col-reverse justify-start flex-1 overflow-y-auto p-4 space-y-1 min-h-0"></section>
        <footer class="p-3 border-t">
          <form id="composer" class="flex gap-2">
            <textarea id="message-input"
              class="flex-1 resize-none border rounded-lg p-2 border-slate-300"
              rows="2"
              placeholder="Type a message..."></textarea>

            <button id="emoji-btn" type="button"
              class="px-2 py-2 rounded-lg border border-slate-300 hover:bg-black/5"
              aria-label="Insert emoji"
              title="Insert emoji">😊</button>

            <button id="send-btn" class="px-4 rounded-lg">Send</button>
          </form>
        </footer>
      </main>
    `;

    this._els.sidebar = this.root.querySelector('#sidebar');
    this._els.userSwitch = this.root.querySelector('#user-switch');
    this._els.userSwitchLeft = this.root.querySelector('#user-switch-left');
    this._els.themeSwitcher = this.root.querySelector('#theme-switcher');
    this._els.conversations = this.root.querySelector('#conversations');

    this._els.header = this.root.querySelector('#chat-header');
    this._els.messages = this.root.querySelector('#messages');

    this._els.footer = this.root.querySelector('footer');
    this._els.composer = this.root.querySelector('#composer');
    this._els.messageInput = this.root.querySelector('#message-input');
    this._els.sendBtn = this.root.querySelector('#send-btn');
    this._els.emojiBtn = this.root.querySelector('#emoji-btn');
  }

  _applyThemeClasses() {
    const T = this.theme.getTheme();

    this.root.className = `h-full flex min-h-0 ${T.appBg}`;

    this._els.sidebar.className = `w-80 flex flex-col min-h-0 border-r ${T.sidebarBg} ${T.sidebarBorder}`;

    this._els.userSwitch.className = `p-3 flex items-center justify-between gap-2 border-b ${T.sidebarBorder}`;

    this._els.conversations.className = `flex-1 overflow-y-auto min-h-0`;

    this._els.header.className = `h-14 flex items-center px-4 border-b ${T.headerBorder} ${T.headerBg}`;

    this._els.footer.className = `p-3 border-t ${T.headerBorder} ${T.headerBg}`;

    this._els.sendBtn.className = `px-4 rounded-lg ${T.primaryBtn}`;

    this._els.emojiBtn.className = `px-2 py-2 rounded-lg border border-slate-300 hover:bg-black/5`;
  }

  _ensureAncestorsAreScrollableSafe() {
    const html = document.documentElement;
    const body = document.body;
    html.style.height = html.style.height || '100%';
    body.style.minHeight = body.style.minHeight || '100%';

    this.root.style.minHeight = '0';
    this.root.style.height = this.root.style.height || '100%';
    this.root.style.display = this.root.style.display || 'flex';

    let p = this.root.parentElement;
    while (p && p !== document.body) {
      const cs = getComputedStyle(p);
      const isFlex = cs.display.includes('flex');
      if (isFlex && cs.minHeight !== '0px') {
        p.style.minHeight = '0';
      }

      if (!p.style.height && (cs.height === 'auto' || cs.height === '')) {
        if (
          p.id?.toLowerCase().includes('app') ||
          p.className.includes('h-full')
        ) {
          p.style.height = '100%';
        }
      }
      p = p.parentElement;
    }
  }

  scrollMessagesToBottom(smooth = false) {
    if (!this._els?.messages) return;
    const el = this._els.messages;
    if (smooth) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }

  appendMessage(node, { autoScroll = true } = {}) {
    this._els.messages.appendChild(node);
    if (autoScroll) this.scrollMessagesToBottom();
  }

  debugScroll() {
    const el = this._els?.messages;
    if (!el) return console.warn('messages el not found');
    console.table({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      overflowY: getComputedStyle(el).overflowY,
      minHeight: getComputedStyle(el).minHeight,
      display: getComputedStyle(el).display,
    });
    console.log('Can scroll? ', el.scrollHeight > el.clientHeight);
  }

  get userSwitchContainer() {
    return this._els.userSwitchLeft;
  }
  get themeSwitcherEl() {
    return this._els.themeSwitcher;
  }
  get conversationsEl() {
    return this._els.conversations;
  }
  get headerEl() {
    return this._els.header;
  }
  get messagesEl() {
    return this._els.messages;
  }
  get composerForm() {
    return this._els.composer;
  }
  get messageInput() {
    return this._els.messageInput;
  }
  get emojiBtn() {
    return this._els.emojiBtn;
  }
}

import { EmojiPicker } from './components/EmojiPicker.js';
import { MessageBubble } from './components/MessageBubble.js';

export class ChatView {
  #bus;
  #appView;
  #theme;
  #usersById = {};
  #convosById = {};
  #activeConvo = null;
  #activeUserId = null;
  #unsubs = [];
  #emojiPicker = null;
  #lastMessages = [];

  constructor({ bus, appView, themeService }) {
    this.#bus = bus;
    this.#appView = appView;
    this.#theme = themeService;
  }

  mount() {
    const form = this.#appView.composerForm;
    const input = this.#appView.messageInput;
    const emojiBtn = this.#appView.emojiBtn;

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || !this.#activeConvo) return;
      this.#bus.emit('ui:messageSubmitted', { text });
      input.value = '';
    });

    let typingTimer = null;
    input?.addEventListener('input', () => {
      this.#bus.emit('ui:typingChanged', { isTyping: true });
      clearTimeout(typingTimer);
      typingTimer = setTimeout(
        () => this.#bus.emit('ui:typingChanged', { isTyping: false }),
        700,
      );
    });

    if (emojiBtn) {
      emojiBtn.addEventListener('mousedown', (e) => e.preventDefault());
      emojiBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.#emojiPicker) {
          this.#emojiPicker = new EmojiPicker({
            mountTarget: emojiBtn,
            themeService: this.#theme,
            onSelect: (emoji) => {
              const ta = this.#appView.messageInput;
              if (!ta) return;
              ta.focus({ preventScroll: true });
              ta.value += emoji;
              ta.dispatchEvent(new Event('input', { bubbles: true }));
            },
          });
        }
        this.#emojiPicker.open();
      });
    }

    const ensureTypingIndicator = () => {
      const host = this.#appView.messagesEl;
      if (!host) return null;
      let bar = host.querySelector('#typing-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'typing-bar';
        bar.className = 'sticky bottom-0 w-full flex justify-start';
        const inner = document.createElement('div');
        inner.id = 'typing-bar-inner';
        inner.className =
          'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs';
        inner.style.display = 'none';
        bar.appendChild(inner);
        host.appendChild(bar);
      }
      return bar;
    };

    ensureTypingIndicator();

    let typingHideTimer = null;

    this.#unsubs.push(
      this.#bus.on('users:updated', ({ users }) => {
        this.#usersById = Object.fromEntries(users.map((u) => [u.id, u]));
      }),

      this.#bus.on('conversations:updated', ({ conversations }) => {
        this.#convosById = Object.fromEntries(
          conversations.map((c) => [c.id, c]),
        );
        this.#renderHeader();
      }),

      this.#bus.on('activeUser:changed', ({ userId }) => {
        this.#activeUserId = userId;
        this.#renderHeader();
      }),

      this.#bus.on('activeConversation:changed', ({ conversationId }) => {
        this.#activeConvo = this.#convosById[conversationId] || null;
        this.#renderHeader();
      }),

      this.#bus.on('messages:updated', ({ conversationId, messages }) => {
        if (this.#activeConvo?.id === conversationId) {
          this.#lastMessages = messages;
          this.#renderMessages(messages);
        }
      }),

      this.#bus.on('theme:changed', () => {
        if (!this.#activeConvo) return;

        if (this.#emojiPicker?.panel) this.#emojiPicker.close();

        const messagesEl = this.#appView.messagesEl;
        if (!messagesEl) ret;

        const prevBottom = messagesEl.scrollHeight - messagesEl.scrollTop;

        this.#renderHeader();

        this.#renderMessages(this.#lastMessages);

        messagesEl.scrollTop = messagesEl.scrollHeight - prevBottom;

        const inner =
          this.#appView.messagesEl?.querySelector('#typing-bar-inner');
        if (inner) {
          const T = this.#theme.getTheme();
          inner.className = `inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${T.subtleText} ${
            T.recvBubble.includes('bg-white') ? 'bg-black/5' : 'bg-black/10'
          }`;
        }
      }),

      this.#bus.on(
        'socket:typing',
        ({ conversationId, fromUserId, isTyping }) => {
          if (!this.#activeConvo || this.#activeConvo.id !== conversationId)
            return;
          if (fromUserId === this.#activeUserId) return;

          const inner =
            this.#appView.messagesEl?.querySelector('#typing-bar-inner');
          if (!inner) return;

          clearTimeout(typingHideTimer);

          if (isTyping) {
            const name = this.#usersById[fromUserId]?.name || 'Someone';
            inner.style.display = 'inline-flex';
            inner.textContent = `${name} is typing…`;
            typingHideTimer = setTimeout(() => {
              inner.style.display = 'none';
              inner.textContent = '';
            }, 2000);
          } else {
            inner.style.display = 'none';
            inner.textContent = '';
          }
        },
      ),
    );
  }

  destroy() {
    this.#unsubs.forEach((off) => off?.());
    this.#unsubs = [];
  }

  #renderHeader() {
    const el = this.#appView.headerEl;
    if (!el) return;
    const T = this.#theme.getTheme();

    el.innerHTML = '';
    if (!this.#activeConvo) return;

    const title = document.createElement('div');
    title.className = `font-semibold ${T.strongText}`;
    title.textContent = this.#activeConvo.isGroup
      ? this.#activeConvo.title
      : (() => {
          const other = this.#activeConvo.participants.find(
            (p) => p !== this.#activeUserId,
          );
          return this.#usersById[other]?.name || 'Chat';
        })();

    el.appendChild(title);
  }

  #renderMessages(messages) {
    const el = this.#appView.messagesEl;
    if (!el) return;
    const T = this.#theme.getTheme();

    el.innerHTML = '';

    messages
      .slice()
      .reverse()
      .forEach((m) => {
        const isOwn = m.from === this.#activeUserId;
        const bubble = MessageBubble.create({
          message: m,
          isOwn,
          isGroup: !!this.#activeConvo?.isGroup,
          usersById: this.#usersById,
          T,
        });
        el.appendChild(bubble);
      });

    let bar = el.querySelector('#typing-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'typing-bar';
      bar.className = 'sticky bottom-0 w-full flex justify-start';
      const inner = document.createElement('div');
      inner.id = 'typing-bar-inner';
      inner.className = `inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${T.subtleText} ${
        T.recvBubble.includes('bg-white') ? 'bg-black/5' : 'bg-black/10'
      }`;
      inner.style.display = 'none';
      bar.appendChild(inner);
      el.appendChild(bar);
    } else {
      const inner = bar.querySelector('#typing-bar-inner');
      if (inner) {
        inner.className = `inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${T.subtleText} ${
          T.recvBubble.includes('bg-white') ? 'bg-black/5' : 'bg-black/10'
        }`;
      }
    }

    el.scrollTop = el.scrollHeight;
  }
}

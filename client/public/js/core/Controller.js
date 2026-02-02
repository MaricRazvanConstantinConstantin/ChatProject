export class Controller {
  #bus;
  #app;
  #users;
  #convos;
  #msgs;
  #socket;
  #unsubs = [];
  constructor({
    bus,
    appState,
    usersModel,
    conversationsModel,
    messagesModel,
    socketClient,
  }) {
    this.#bus = bus;
    this.#app = appState;
    this.#users = usersModel;
    this.#convos = conversationsModel;
    this.#msgs = messagesModel;
    this.#socket = socketClient;
  }

  start() {
    this.#unsubs.push(
      this.#bus.on('ui:activeUserSwitched', async ({ userId }) => {
        this.#app.setActiveUser(userId);
        this.#socket.connect(userId);
        await this.#users.fetchUsers();
        await this.#convos.fetchForActiveUser();
        const convs = this.#convos.getAll();
        if (convs[0]) this.#app.setActiveConversation(convs[0].id);
      }),
      this.#bus.on('ui:conversationSelected', async ({ conversationId }) => {
        this.#app.setActiveConversation(conversationId);
        const msgs = await this.#msgs.fetchMessages(conversationId);
        const upTo = msgs.length ? msgs[msgs.length - 1].timestamp : Date.now();
        await this.#convos.resetUnread(conversationId, upTo);
        this.#socket.emitReadUpTo(conversationId, upTo);
      }),
      this.#bus.on('ui:messageSubmitted', async ({ text }) => {
        const cid = this.#app.getActiveConversationId();
        if (!cid) return;
        await this.#msgs.sendMessage({ conversationId: cid, text });
      }),
      this.#bus.on('ui:typingChanged', ({ isTyping }) => {
        const cid = this.#app.getActiveConversationId();
        if (cid) this.#socket.emitTyping(cid, isTyping);
      }),

      this.#bus.on('socket:messageCreated', (p) =>
        this.#msgs.onServerCreated(p),
      ),
      this.#bus.on('socket:conversationUpdated', (c) =>
        this.#convos.applyServerUpdate(c),
      ),
      this.#bus.on('socket:messageRead', (p) => this.#msgs.onServerRead(p)),
    );
  }

  stop() {
    this.#unsubs.forEach((off) => off?.());
    this.#unsubs = [];
    this.#socket.disconnect();
  }
}

export class MessagesModel {
  #bus;
  #api;
  #app;
  #byConversation = new Map();
  constructor({ bus, api, appState }) {
    this.#bus = bus;
    this.#api = api;
    this.#app = appState;
  }
  #ensure(convId) {
    if (!this.#byConversation.has(convId))
      this.#byConversation.set(convId, { items: [] });
    return this.#byConversation.get(convId);
  }
  #upsert(convId, msg) {
    const list = this.#ensure(convId).items;
    const i = list.findIndex((m) => m.id === msg.id);
    if (i === -1) list.push(msg);
    else list[i] = msg;
    list.sort((a, b) => a.timestamp - b.timestamp);
  }
  getMessages(conversationId) {
    return this.#ensure(conversationId).items;
  }
  async fetchMessages(conversationId, { before, limit = 50 } = {}) {
    const { items } = await this.#api.getMessages(conversationId, {
      before,
      limit,
    });
    for (const m of items) this.#upsert(conversationId, m);
    this.#bus.emit('messages:updated', {
      conversationId,
      messages: this.getMessages(conversationId),
    });
    return items;
  }
  async sendMessage({ conversationId, text }) {
    const clientTempId = `tmp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const from = this.#app.getActiveUserId();
    const optimistic = {
      id: clientTempId,
      conversationId,
      from,
      type: 'text',
      text,
      timestamp: Date.now(),
      deliveredTo: [],
      readBy: [],
      pending: true,
    };
    this.#upsert(conversationId, optimistic);
    this.#bus.emit('message:added', optimistic);
    this.#bus.emit('messages:updated', {
      conversationId,
      messages: this.getMessages(conversationId),
    });
    try {
      await this.#api.sendMessage({ conversationId, text, clientTempId });
    } catch (e) {
      const list = this.#ensure(conversationId).items;
      const i = list.findIndex((m) => m.id === clientTempId);
      if (i !== -1) list[i].failed = true;
      this.#bus.emit('messages:updated', {
        conversationId,
        messages: this.getMessages(conversationId),
      });
    }
  }
  onServerCreated({ message, clientTempId }) {
    const list = this.#ensure(message.conversationId).items;
    if (clientTempId) {
      const i = list.findIndex((m) => m.id === clientTempId);
      if (i !== -1) list.splice(i, 1);
    }
    this.#upsert(message.conversationId, message);
    this.#bus.emit('messages:updated', {
      conversationId: message.conversationId,
      messages: this.getMessages(message.conversationId),
    });
  }
  onServerRead({ conversationId, messageIds, readerId, at }) {
    const list = this.#ensure(conversationId).items;
    for (const m of list) {
      if (!messageIds || messageIds.includes(m.id)) {
        if (m.from === readerId) continue;
        m.readBy = m.readBy || [];
        if (!m.readBy.some((r) => r.userId === readerId))
          m.readBy.push({ userId: readerId, at });
      }
    }
    this.#bus.emit('message:read:updated', {
      conversationId,
      messageIds,
      readerId,
    });
    this.#bus.emit('messages:updated', {
      conversationId,
      messages: this.getMessages(conversationId),
    });
  }
}

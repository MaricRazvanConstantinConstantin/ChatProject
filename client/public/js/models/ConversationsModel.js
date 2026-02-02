export class ConversationsModel {
  #bus;
  #api;
  #app;
  #conversations = [];
  constructor({ bus, api, appState }) {
    this.#bus = bus;
    this.#api = api;
    this.#app = appState;
  }
  async fetchForActiveUser() {
    const uid = this.#app.getActiveUserId();
    if (!uid) return [];
    this.#conversations = await this.#api.getConversationsFor(uid);
    this.#conversations.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
    this.#bus.emit('conversations:updated', {
      conversations: this.#conversations,
    });
    return this.#conversations;
  }
  applyServerUpdate(convo) {
    const i = this.#conversations.findIndex((c) => c.id === convo.id);
    if (i === -1) this.#conversations.push(convo);
    else this.#conversations[i] = convo;
    this.#conversations.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
    this.#bus.emit('conversations:updated', {
      conversations: this.#conversations,
    });
  }
  getAll() {
    return this.#conversations;
  }
  async resetUnread(conversationId, at) {
    const uid = this.#app.getActiveUserId();
    await this.#api.resetUnread(conversationId, uid, at);
    const i = this.#conversations.findIndex((c) => c.id === conversationId);
    if (i !== -1) {
      this.#conversations[i].unreadByUser = {
        ...this.#conversations[i].unreadByUser,
        [uid]: 0,
      };
      this.#bus.emit('conversations:updated', {
        conversations: this.#conversations,
      });
    }
  }
}

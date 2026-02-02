export class AppStateModel {
  #bus;
  #state = { activeUserId: null, activeConversationId: null };
  constructor(bus) {
    this.#bus = bus;
  }
  getActiveUserId() {
    return this.#state.activeUserId;
  }
  setActiveUser(userId) {
    this.#state.activeUserId = userId;
    this.#bus.emit('activeUser:changed', { userId });
  }
  getActiveConversationId() {
    return this.#state.activeConversationId;
  }
  setActiveConversation(conversationId) {
    this.#state.activeConversationId = conversationId;
    this.#bus.emit('activeConversation:changed', { conversationId });
  }
}

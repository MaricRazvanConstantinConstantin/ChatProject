export class SocketClient {
  #socket = null;
  #bus;
  #url;
  constructor({ bus, url }) {
    this.#bus = bus;
    this.#url = url;
  }
  connect(userId) {
    this.disconnect();
    this.#socket = io(this.#url, { query: { userId } });
    this.#socket.on('message:created', (payload) =>
      this.#bus.emit('socket:messageCreated', payload),
    );
    this.#socket.on('conversation:updated', (convo) =>
      this.#bus.emit('socket:conversationUpdated', convo),
    );
    this.#socket.on('message:read', (payload) =>
      this.#bus.emit('socket:messageRead', payload),
    );
    this.#socket.on('presence:typing', (payload) =>
      this.#bus.emit('socket:typing', payload),
    );
  }
  emitTyping(conversationId, isTyping) {
    this.#socket?.emit('typing', { conversationId, isTyping });
  }
  emitReadUpTo(conversationId, upTo) {
    this.#socket?.emit('read:upTo', { conversationId, upTo });
  }
  disconnect() {
    if (this.#socket) {
      this.#socket.disconnect();
      this.#socket = null;
    }
  }
}

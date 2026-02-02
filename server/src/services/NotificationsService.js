export class NotificationsService {
  #io = null;
  constructor({ io } = {}) {
    this.#io = io || null;
  }
  setIo(io) {
    this.#io = io;
  }

  messageCreated(conversationId, message, clientTempId) {
    this.#io
      ?.to(conversationId)
      .emit('message:created', { message, clientTempId });
  }
  conversationUpdated(conversation) {
    this.#io?.to(conversation.id).emit('conversation:updated', conversation);
  }
  messageRead(conversationId, payload) {
    this.#io?.to(conversationId).emit('message:read', payload);
  }
  typing(conversationId, payload) {
    this.#io?.to(conversationId).emit('presence:typing', payload);
  }
}

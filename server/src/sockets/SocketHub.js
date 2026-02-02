export class SocketHub {
  #io;
  #conversationsRepo;
  #readReceiptsService;
  #notifications;

  constructor({ io, conversationsRepo, readReceiptsService, notifications }) {
    this.#io = io;
    this.#conversationsRepo = conversationsRepo;
    this.#readReceiptsService = readReceiptsService;
    this.#notifications = notifications;
  }

  register() {
    this.#io.on('connection', (socket) => {
      const { userId } = socket.handshake.query;
      if (!userId) {
        socket.disconnect(true);
        return;
      }

      const convs = this.#conversationsRepo.listForUser(userId);
      for (const c of convs) socket.join(c.id);

      socket.on('typing', ({ conversationId, isTyping }) => {
        this.#notifications.typing(conversationId, {
          conversationId,
          fromUserId: userId,
          isTyping: !!isTyping,
        });
      });

      socket.on('read:upTo', ({ conversationId, upTo }) => {
        const { messageIds, at } = this.#readReceiptsService.markReadUpTo({
          conversationId,
          readerId: userId,
          upTo,
          at: Date.now(),
        });
      });
    });
  }
}

import { HttpError } from '../utils/HttpError.js';

export class ReadReceiptsService {
  #messagesRepo;
  #conversationsRepo;
  #notifications;
  constructor({ messagesRepo, conversationsRepo, notifications }) {
    this.#messagesRepo = messagesRepo;
    this.#conversationsRepo = conversationsRepo;
    this.#notifications = notifications;
  }

  markReadUpTo({ conversationId, readerId, upTo, at = Date.now() }) {
    const convo = this.#conversationsRepo.get(conversationId);
    if (!convo) throw new HttpError(404, 'NotFound', 'conversation not found');
    const ids = this.#messagesRepo.listIdsUpTo(conversationId, upTo, readerId);
    this.#messagesRepo.markRead(conversationId, ids, readerId, at);
    const unreadByUser = { ...convo.unreadByUser, [readerId]: 0 };
    const updated = this.#conversationsRepo.update(conversationId, {
      unreadByUser,
    });

    this.#notifications.messageRead(conversationId, {
      conversationId,
      messageIds: ids,
      readerId,
      at,
    });
    this.#notifications.conversationUpdated(updated);

    return { messageIds: ids, at, unreadByUser: updated.unreadByUser };
  }
}

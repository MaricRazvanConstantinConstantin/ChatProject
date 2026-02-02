import { nanoid } from 'nanoid';
import { HttpError } from '../utils/HttpError.js';

export class MessagesService {
  #messagesRepo;
  #conversationsRepo;
  #notifications;
  constructor({ messagesRepo, conversationsRepo, notifications }) {
    this.#messagesRepo = messagesRepo;
    this.#conversationsRepo = conversationsRepo;
    this.#notifications = notifications;
  }

  list(conversationId, query) {
    return this.#messagesRepo.list(conversationId, query);
  }

  create({ conversationId, from, text, clientTempId, now = Date.now() }) {
    const convo = this.#conversationsRepo.get(conversationId);
    if (!convo) throw new HttpError(404, 'NotFound', 'conversation not found');
    if (!from) throw new HttpError(401, 'Unauthorized', 'X-User-Id required');
    if (!text) throw new HttpError(400, 'ValidationError', 'text required');

    const id = nanoid();
    const message = {
      id,
      conversationId,
      from,
      type: 'text',
      text,
      timestamp: now,
      deliveredTo: convo.participants.filter((p) => p !== from),
      readBy: [],
    };
    this.#messagesRepo.append(message);

    const unreadByUser = { ...convo.unreadByUser };
    for (const p of convo.participants) {
      if (p === from) continue;
      unreadByUser[p] = (unreadByUser[p] || 0) + 1;
    }
    const updated = this.#conversationsRepo.update(conversationId, {
      lastMessageAt: now,
      unreadByUser,
    });

    this.#notifications.messageCreated(conversationId, message, clientTempId);
    this.#notifications.conversationUpdated(updated);

    return message;
  }
}

import { HttpError } from '../utils/HttpError.js';

export class ConversationsService {
  #conversationsRepo;
  constructor({ conversationsRepo }) {
    this.#conversationsRepo = conversationsRepo;
  }

  listForUser(userId) {
    if (!userId)
      throw new HttpError(400, 'ValidationError', 'participant required');
    return this.#conversationsRepo.listForUser(userId);
  }

  getOne(id) {
    const conv = this.#conversationsRepo.get(id);
    if (!conv) throw new HttpError(404, 'NotFound', 'conversation not found');
    return conv;
  }

  update(id, patch) {
    const conv = this.#conversationsRepo.update(id, patch);
    if (!conv) throw new HttpError(404, 'NotFound', 'conversation not found');
    return conv;
  }
}

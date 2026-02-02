import { HttpError } from '../utils/HttpError.js';

export class MessagesController {
  #messagesService;
  constructor({ messagesService }) {
    this.#messagesService = messagesService;
  }

  list = (req, res) => {
    try {
      const { id } = req.params;
      const { before, limit } = req.query;
      const payload = this.#messagesService.list(id, {
        before: before ? Number(before) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      res.json(payload);
    } catch (e) {
      this.#handleError(e, res);
    }
  };

  create = (req, res) => {
    try {
      const from = req.userId;
      const { conversationId, text, clientTempId } = req.body || {};
      if (!conversationId)
        throw new HttpError(400, 'ValidationError', 'conversationId required');
      const msg = this.#messagesService.create({
        conversationId,
        from,
        text,
        clientTempId,
        now: Date.now(),
      });
      res.status(201).json(msg);
    } catch (e) {
      this.#handleError(e, res);
    }
  };

  #handleError(e, res) {
    if (e.status) return res.status(e.status).json(e.toJSON());
    return res.status(500).json({
      error: { code: 'ServerError', message: e.message || 'unexpected' },
    });
  }
}

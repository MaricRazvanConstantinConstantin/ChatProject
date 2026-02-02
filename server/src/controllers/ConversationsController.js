export class ConversationsController {
  #conversationsService;
  #readReceiptsService;
  constructor({ conversationsService, readReceiptsService }) {
    this.#conversationsService = conversationsService;
    this.#readReceiptsService = readReceiptsService;
  }

  listForUser = (req, res) => {
    try {
      const { participant } = req.query;
      res.json(this.#conversationsService.listForUser(participant));
    } catch (e) {
      this.#handleError(e, res);
    }
  };

  getOne = (req, res) => {
    try {
      res.json(this.#conversationsService.getOne(req.params.id));
    } catch (e) {
      this.#handleError(e, res);
    }
  };

  resetUnread = (req, res) => {
    try {
      const id = req.params.id;
      const { userId, at } = req.body || {};
      if (!userId)
        throw new HttpError(400, 'ValidationError', 'userId required');
      const upTo = at ?? Number.MAX_SAFE_INTEGER;
      const payload = this.#readReceiptsService.markReadUpTo({
        conversationId: id,
        readerId: userId,
        upTo,
        at: Date.now(),
      });
      res.json({ conversationId: id, unreadByUser: payload.unreadByUser });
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

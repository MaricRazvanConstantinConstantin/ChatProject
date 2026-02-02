export class UsersController {
  #usersService;
  constructor({ usersService }) {
    this.#usersService = usersService;
  }

  list = (req, res) => {
    try {
      res.json(this.#usersService.list());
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

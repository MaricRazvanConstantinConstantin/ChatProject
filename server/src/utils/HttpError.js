export class HttpError extends Error {
  constructor(
    status = 500,
    code = 'ServerError',
    message = 'Unexpected error',
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
  toJSON() {
    return { error: { code: this.code, message: this.message } };
  }
}

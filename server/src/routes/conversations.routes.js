import { Router } from 'express';
export function conversationsRouter(controller) {
  const r = Router();
  r.get('/', controller.listForUser);
  r.get('/:id', controller.getOne);
  r.patch('/:id/unread/reset', controller.resetUnread);
  return r;
}

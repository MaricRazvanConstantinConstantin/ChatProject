import { Router } from 'express';
export function messagesRouter(controller) {
  const r = Router();
  r.get('/conversations/:id/messages', controller.list);
  r.post('/messages', controller.create);
  return r;
}

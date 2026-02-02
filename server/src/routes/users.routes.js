import { Router } from 'express';
export function usersRouter(controller) {
  const r = Router();
  r.get('/', controller.list);
  return r;
}

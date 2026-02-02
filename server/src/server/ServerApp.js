import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

import { HttpError } from '../utils/HttpError.js';

import { UsersRepo } from '../repositories/UsersRepo.js';
import { ConversationsRepo } from '../repositories/ConversationsRepo.js';
import { MessagesRepo } from '../repositories/MessagesRepo.js';

import { UsersService } from '../services/UsersService.js';
import { ConversationsService } from '../services/ConversationsService.js';
import { MessagesService } from '../services/MessagesService.js';
import { ReadReceiptsService } from '../services/ReadReceiptsService.js';
import { NotificationsService } from '../services/NotificationsService.js';

import { UsersController } from '../controllers/UsersController.js';
import { ConversationsController } from '../controllers/ConversationsController.js';
import { MessagesController } from '../controllers/MessagesController.js';

import { usersRouter } from '../routes/users.routes.js';
import { conversationsRouter } from '../routes/conversations.routes.js';
import { messagesRouter } from '../routes/messages.routes.js';

import { SocketHub } from '../sockets/SocketHub.js';

export class ServerApp {
  #app;
  #server;
  #io;
  #repos;
  #services;
  #controllers;

  constructor({ port = 4000, corsOrigin = 'http://localhost:3000' } = {}) {
    this.#app = express();
    this.#app.use(cors({ origin: corsOrigin }));
    this.#app.use(express.json());

    this.#app.use((req, _res, next) => {
      req.userId = req.header('X-User-Id') || null;
      next();
    });

    this.#server = http.createServer(this.#app);
    this.#io = new SocketIOServer(this.#server, {
      cors: { origin: corsOrigin, methods: ['GET', 'POST', 'PATCH'] },
    });

    const usersRepo = new UsersRepo();
    const conversationsRepo = new ConversationsRepo();
    const messagesRepo = new MessagesRepo();
    this.#repos = { usersRepo, conversationsRepo, messagesRepo };

    const notifications = new NotificationsService({ io: this.#io });

    const usersService = new UsersService({ usersRepo });
    const conversationsService = new ConversationsService({
      conversationsRepo,
    });
    const readReceiptsService = new ReadReceiptsService({
      messagesRepo,
      conversationsRepo,
      notifications,
    });
    const messagesService = new MessagesService({
      messagesRepo,
      conversationsRepo,
      notifications,
    });
    this.#services = {
      usersService,
      conversationsService,
      readReceiptsService,
      messagesService,
      notifications,
    };

    const usersController = new UsersController({ usersService });
    const conversationsController = new ConversationsController({
      conversationsService,
      readReceiptsService,
    });
    const messagesController = new MessagesController({ messagesService });
    this.#controllers = {
      usersController,
      conversationsController,
      messagesController,
    };

    this.#app.use('/users', usersRouter(usersController));
    this.#app.use(
      '/conversations',
      conversationsRouter(conversationsController),
    );
    this.#app.use('/', messagesRouter(messagesController));

    const hub = new SocketHub({
      io: this.#io,
      conversationsRepo,
      readReceiptsService,
      notifications,
    });
    hub.register();

    this.#app.use((err, _req, res, _next) => {
      if (err instanceof HttpError)
        return res.status(err.status).json(err.toJSON());
      res.status(500).json({
        error: { code: 'ServerError', message: err?.message || 'unexpected' },
      });
    });

    this.port = port;
  }

  listen() {
    this.#server.listen(this.port, () =>
      console.log(`Server on http://localhost:${this.port}`),
    );
  }
}

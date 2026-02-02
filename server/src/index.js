import dotenv from 'dotenv';
dotenv.config();

import { ServerApp } from './server/ServerApp.js';

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

new ServerApp({ port: PORT, corsOrigin: CORS_ORIGIN }).listen();

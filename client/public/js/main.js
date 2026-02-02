import { EventBus } from './core/EventBus.js';
import { ApiClient } from './services/ApiClient.js';
import { AppStateModel } from './models/AppStateModel.js';
import { UsersModel } from './models/UsersModel.js';
import { ConversationsModel } from './models/ConversationsModel.js';
import { MessagesModel } from './models/MessagesModel.js';
import { AppView } from './views/AppView.js';
import { SidebarView } from './views/SidebarView.js';
import { ChatView } from './views/ChatView.js';
import { SocketClient } from './services/SocketClient.js';
import { Controller } from './core/Controller.js';
import { ThemeService } from './theme.js';
import { ThemeSwitcher } from './views/components/ThemeSwitcher.js';

const bus = new EventBus();
const appState = new AppStateModel(bus);
const themeService = new ThemeService(bus);
const serverURL = 'http://localhost:4000';

const api = new ApiClient({
  baseUrl: serverURL,
  getActiveUserId: () => appState.getActiveUserId(),
});
const socket = new SocketClient({ bus, url: serverURL });

const usersModel = new UsersModel({ bus, api });
const conversationsModel = new ConversationsModel({ bus, api, appState });
const messagesModel = new MessagesModel({ bus, api, appState });

const root = document.getElementById('app');
const appView = new AppView(root, { themeService, bus });
appView.mount();

const sidebarView = new SidebarView({ bus, appView, themeService });
const chatView = new ChatView({ bus, appView, themeService });
sidebarView.mount();
chatView.mount();

const themeSwitcher = new ThemeSwitcher({
  mountEl: appView.themeSwitcherEl,
  bus,
  themeService,
});
themeSwitcher.mount();

const controller = new Controller({
  bus,
  appState,
  usersModel,
  conversationsModel,
  messagesModel,
  socketClient: socket,
});
controller.start();

(async function boot() {
  const users = await usersModel.fetchUsers();
  const defaultUser = users[0]?.id || 'u1';
  bus.emit('ui:activeUserSwitched', { userId: defaultUser });
})();

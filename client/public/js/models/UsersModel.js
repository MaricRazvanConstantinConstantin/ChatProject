export class UsersModel {
  #bus;
  #api;
  #users = [];
  constructor({ bus, api }) {
    this.#bus = bus;
    this.#api = api;
  }
  async fetchUsers() {
    this.#users = await this.#api.getUsers();
    this.#bus.emit('users:updated', { users: this.#users });
    return this.#users;
  }
  getAll() {
    return this.#users;
  }
  getMap() {
    return Object.fromEntries(this.#users.map((u) => [u.id, u]));
  }
}

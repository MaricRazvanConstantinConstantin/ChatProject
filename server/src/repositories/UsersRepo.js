export class UsersRepo {
  #users = [
    { id: 'u1', name: 'Alice', color: 'indigo', avatarUrl: null },
    { id: 'u2', name: 'Bob', color: 'emerald', avatarUrl: null },
    { id: 'u3', name: 'Charlie', color: 'amber', avatarUrl: null },
    { id: 'u4', name: 'Dana', color: 'rose', avatarUrl: null },
    { id: 'u5', name: 'Eve', color: 'sky', avatarUrl: null },
  ];

  list() {
    return this.#users;
  }
  get(id) {
    return this.#users.find((u) => u.id === id) || null;
  }
}

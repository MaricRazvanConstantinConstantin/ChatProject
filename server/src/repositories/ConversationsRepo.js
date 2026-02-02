export class ConversationsRepo {
  #conversations = [
    {
      id: 'c1',
      isGroup: true,
      title: 'Weekend Trip',
      participants: ['u1', 'u2', 'u3', 'u4'],
      admins: ['u1'],
      lastMessageAt: 1730000000000,
      unreadByUser: { u1: 0, u2: 0, u3: 0, u4: 0, u5: 0 },
    },
    {
      id: 'c2',
      isGroup: false,
      participants: ['u1', 'u2'],
      lastMessageAt: 1730000001000,
      unreadByUser: { u1: 0, u2: 0, u3: 0, u4: 0, u5: 0 },
    },
    {
      id: 'c3',
      isGroup: false,
      participants: ['u4', 'u5'],
      lastMessageAt: 1730000002000,
      unreadByUser: { u1: 0, u2: 0, u3: 0, u4: 0, u5: 0 },
    },
  ];

  listForUser(userId) {
    return this.#conversations
      .filter((c) => c.participants.includes(userId))
      .sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  }
  get(id) {
    return this.#conversations.find((c) => c.id === id) || null;
  }
  update(id, patch) {
    const idx = this.#conversations.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    this.#conversations[idx] = { ...this.#conversations[idx], ...patch };
    return this.#conversations[idx];
  }
  create(data) {
    this.#conversations.push(data);
    return data;
  }
}

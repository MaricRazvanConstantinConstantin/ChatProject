export class MessagesRepo {
  #messages = [
    {
      id: 'm1',
      conversationId: 'c1',
      from: 'u1',
      type: 'text',
      text: "Who's driving?",
      timestamp: 1730000000000,
      deliveredTo: ['u2', 'u3', 'u4'],
      readBy: [],
    },
    {
      id: 'm2',
      conversationId: 'c2',
      from: 'u2',
      type: 'text',
      text: 'Lunch at 12?',
      timestamp: 1730000001000,
      deliveredTo: ['u1'],
      readBy: [],
    },
    {
      id: 'm3',
      conversationId: 'c3',
      from: 'u4',
      type: 'text',
      text: 'Meeting link?',
      timestamp: 1730000002000,
      deliveredTo: ['u5'],
      readBy: [],
    },
  ];

  list(conversationId, { before, limit = 50 } = {}) {
    let result = this.#messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.timestamp - b.timestamp);
    if (before) result = result.filter((m) => m.timestamp < before);
    const items = result.slice(-limit);
    const nextBefore =
      result.length > items.length ? items[0].timestamp : undefined;
    return { items, nextBefore };
  }

  append(message) {
    this.#messages.push(message);
    return message;
  }

  listIdsUpTo(conversationId, upToTs, readerId) {
    return this.#messages
      .filter(
        (m) =>
          m.conversationId === conversationId &&
          m.timestamp <= upToTs &&
          m.from !== readerId,
      )
      .map((m) => m.id);
  }

  markRead(conversationId, messageIds, readerId, at) {
    for (const m of this.#messages) {
      if (m.conversationId !== conversationId) continue;
      if (!messageIds.includes(m.id)) continue;
      m.readBy = m.readBy || [];
      if (!m.readBy.some((r) => r.userId === readerId))
        m.readBy.push({ userId: readerId, at });
    }
  }
}

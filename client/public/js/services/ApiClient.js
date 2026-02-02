export class ApiClient {
  #base;
  #getUserId;
  constructor({ baseUrl, getActiveUserId }) {
    this.#base = baseUrl;
    this.#getUserId = getActiveUserId;
  }
  async #req(path, { method = 'GET', body } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const uid = this.#getUserId?.();
    if (uid) headers['X-User-Id'] = uid;
    const res = await fetch(`${this.#base}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok)
      throw new Error(
        (await res.json().catch(() => ({ error: { message: res.statusText } })))
          .error?.message || res.statusText,
      );
    return res.json();
  }
  getUsers() {
    return this.#req('/users');
  }
  getConversationsFor(userId) {
    return this.#req(
      `/conversations?participant=${encodeURIComponent(userId)}`,
    );
  }
  getConversation(id) {
    return this.#req(`/conversations/${id}`);
  }
  resetUnread(id, userId, at) {
    return this.#req(`/conversations/${id}/unread/reset`, {
      method: 'PATCH',
      body: { userId, at },
    });
  }
  getMessages(conversationId, { before, limit = 50 } = {}) {
    const q = new URLSearchParams();
    if (before) q.set('before', before);
    if (limit) q.set('limit', limit);
    return this.#req(
      `/conversations/${conversationId}/messages?${q.toString()}`,
    );
  }
  sendMessage({ conversationId, text, clientTempId }) {
    return this.#req(`/messages`, {
      method: 'POST',
      body: { conversationId, text, clientTempId },
    });
  }
}

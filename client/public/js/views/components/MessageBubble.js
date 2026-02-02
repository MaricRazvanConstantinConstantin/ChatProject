import { UserAvatar } from './UserAvatar.js';

export class MessageBubble {
  static create({ message, isOwn, isGroup, usersById, T }) {
    const wrap = document.createElement('div');

    wrap.className = `flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`;

    const bubble = document.createElement('div');
    bubble.className = `${isOwn ? T.sentBubble : T.recvBubble} max-w-[70%] px-3 py-2 rounded-2xl`;

    if (!isOwn && isGroup) {
      const sender = usersById[message.from];
      const name = document.createElement('div');
      name.className = `text-xs ${T.subtleText} mb-1`;
      name.textContent = sender?.name || message.from;
      bubble.appendChild(name);
    }

    const text = document.createElement('div');
    text.textContent = message.text;
    bubble.appendChild(text);

    const readers = (message.readBy || [])
      .map((r) => r.userId)
      .filter((uid) => uid !== message.from);
    if (readers.length) {
      const row = document.createElement('div');
      row.className = `mt-1 flex items-center gap-1 ${isOwn ? 'justify-end' : 'justify-start'}`;
      const max = 3;
      readers.slice(0, max).forEach((uid) => {
        const u = usersById[uid];
        const av = UserAvatar.create({
          size: 16,
          name: u?.name || '?',
          color: u?.color || 'slate',
        });
        av.classList.add('shadow', 'ring-1', 'ring-white');
        row.appendChild(av);
      });
      if (readers.length > max) {
        const more = document.createElement('span');
        more.className = `text-[10px] ${T.subtleText}`;
        more.textContent = `+${readers.length - max}`;
        row.appendChild(more);
      }
      bubble.appendChild(row);
    }

    wrap.appendChild(bubble);
    return wrap;
  }
}

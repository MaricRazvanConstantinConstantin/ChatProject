export class UserAvatar {
  static create({ size = 24, name = '?', color = 'slate' } = {}) {
    const el = document.createElement('div');
    el.className = `inline-flex items-center justify-center rounded-full bg-${color}-500 text-white border border-white`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.fontSize = `${Math.floor(size / 2.2)}px`;
    el.textContent = (name || '?').slice(0, 1).toUpperCase();
    return el;
  }
}

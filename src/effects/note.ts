// Inspirado en el pen "Sticky note" de las referencias.
import { el, type Label } from '../dom';
import { m } from '../i18n';

/** Nota adhesiva: se agregan ítems y se tachan con un clic. Nada se guarda ni se envía. */
export function stickyNote(title: Label, items: Label[]) {
  const list = el('ul');
  const add = (text: Label) => {
    const item = el('button', { type: 'button', 'aria-pressed': 'false' }, text);
    item.addEventListener('click', () =>
      item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true')));
    list.append(el('li', {}, item));
  };
  items.forEach(add);

  const input = el('input', { type: 'text', maxlength: '40', placeholder: () => m().note.add, 'aria-label': () => m().note.addLabel });
  const form = el('form', {}, input);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    add(text);
    input.value = '';
    list.scrollTop = list.scrollHeight;
  });

  return el('aside', { class: 'note', 'aria-label': title, 'data-no-nav': true },
    el('h3', {}, title), list, form, el('small', {}, () => m().note.privacy));
}

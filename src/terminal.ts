import { profile } from './data/profile';
import { projects } from './data/projects';
import { technologies } from './data/technologies';
import { el } from './dom';
import { blackletter } from './effects/blackletter';
import { isLang, m, setLang, tr } from './i18n';
import { revealMail } from './mail';
import { isCalm, setMode } from './mode';
import { noEscape, openDialog } from './windows';

interface TerminalActions {
  sections: { id: string; label: () => string }[];
  goTo: (index: number) => void;
  openProject: (index: number) => void;
  openCube: () => void;
  showPipes: () => void;
}

type Output = (Node | string)[];

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function openTerminal(actions: TerminalActions) {
  const log = el('div', { class: 'cmd-log', role: 'log' });
  const input = el('input', { type: 'text', 'aria-label': m().cmd.input, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const form = el('form', {}, el('span', { 'aria-hidden': 'true' }, 'C:\\Mateo>'), input);
  const screen = el('div', { class: 'cmd' }, log, form);
  const dialog = openDialog({ title: 'cmd.exe', icon: 'terminal', className: 'cmd-window', body: [screen] });

  const history: string[] = [];
  let cursor = 0;

  const print = (...content: Output) => log.append(el('div', {}, ...content));
  const leave = (action: () => void): Output => {
    dialog.close();
    action();
    return [];
  };
  const link = (name: string, href: string): Output =>
    [`${name.padEnd(10)}`, href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, href.replace('mailto:', '')) : m().contact.soon, '\n'];
  const modes: Record<string, 'calm' | 'full'> = { calm: 'calm', tranquilo: 'calm', full: 'full', completo: 'full' };

  const commands: Record<string, (argument: string) => Output> = {
    help: () => [m().cmd.help],
    whoami: () => [`${profile.fullName}, ${m().about.years(profile.age)}.\n${tr(profile.career)}.\n${tr(profile.status)}.`],
    tech: () => [technologies.map((t) => `${tr(t.name).padEnd(16)}${t.items.join(', ')}`).join('\n')],
    projects: () => [`${projects.map((p, i) => `${i + 1}  ${p.name}`).join('\n')}\n\n${m().cmd.openHint}`],
    open: (argument) => {
      const index = Number(argument) - 1;
      return projects[index] ? leave(() => actions.openProject(index)) : [m().cmd.noProject(projects.length)];
    },
    contact: () => {
      const { github, linkedin, cv } = profile.links;
      return [...link(m().contact.mail, `mailto:${revealMail()}`), ...link('GitHub', github), ...link('LinkedIn', linkedin), ...link(m().contact.cv, cv)];
    },
    go: (argument) => {
      const index = actions.sections.findIndex((s) =>
        argument && (s.id.startsWith(argument) || normalize(s.label()).startsWith(argument)));
      return index >= 0 ? leave(() => actions.goTo(index)) : [`${m().cmd.sections}: ${actions.sections.map((s) => normalize(s.label())).join(', ')}`];
    },
    mode: (argument) => {
      const mode = Object.hasOwn(modes, argument) ? modes[argument] : undefined;
      if (!mode) return [m().cmd.modeUsage];
      setMode(mode);
      return [mode === 'full' ? m().cmd.modeFull : m().cmd.modeCalm];
    },
    lang: (argument) => {
      if (!isLang(argument)) return [m().cmd.langUsage];
      setLang(argument);
      return [m().cmd.langDone];
    },
    cube: () => leave(actions.openCube),
    date: () => [new Date().toLocaleString(m().locale)],
    cls: () => {
      log.replaceChildren();
      return [];
    },
    exit: () => leave(() => {}),
    // Secretos: no figuran en la ayuda.
    hello: () => [isCalm() ? m().cmd.helloCalm : m().cmd.helloFull],
    sudo: () => [m().cmd.sudo],
    format: () => [m().cmd.format],
    finals: () => [m().cmd.finals],
    eye: () => (isCalm() ? [m().cmd.noEye] : leave(noEscape)),
    aftermath: () => (isCalm() ? [m().cmd.onlyFull] : [blackletter('aftermath')]),
    pipes: () => (isCalm() ? [m().cmd.onlyFull] : leave(actions.showPipes)),
  };
  // Los nombres en español y portugués funcionan siempre, sin importar el idioma elegido.
  const aliases: Record<string, string> = {
    ayuda: 'help', ajuda: 'help', '?': 'help', quien: 'whoami', quem: 'whoami', technologies: 'tech', tecnologias: 'tech',
    proyectos: 'projects', projetos: 'projects', dir: 'projects', ls: 'projects', abrir: 'open', contacto: 'contact', contato: 'contact',
    ir: 'go', modo: 'mode', idioma: 'lang', language: 'lang', cubo: 'cube', fecha: 'date', data: 'date', clear: 'cls',
    salir: 'exit', sair: 'exit', hola: 'hello', oi: 'hello', hi: 'hello', finales: 'finals', provas: 'finals',
    ojo: 'eye', olho: 'eye', tuberias: 'pipes', canos: 'pipes',
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = input.value.trim();
    input.value = '';
    print(`C:\\Mateo>${raw}`);
    if (raw) {
      history.push(raw);
      const [name = '', ...rest] = normalize(raw).split(/\s+/);
      const command = Object.hasOwn(aliases, name) ? aliases[name]! : name;
      const output = Object.hasOwn(commands, command)
        ? commands[command]!(rest.join(' '))
        : [m().cmd.unknown(raw)];
      if (output.length) print(...output);
    }
    cursor = history.length;
    form.scrollIntoView({ block: 'nearest' });
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[cursor] ?? '';
  });
  screen.addEventListener('click', () => {
    if (!window.getSelection()?.toString()) input.focus();
  });

  print(m().cmd.intro);
  input.focus();
}

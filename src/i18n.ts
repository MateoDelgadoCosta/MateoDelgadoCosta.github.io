export const languages = { en: 'English', es: 'Español', pt: 'Português' } as const;
export type Lang = keyof typeof languages;
export type Localized = Record<Lang, string>;

const en = {
  locale: 'en-GB',
  description: 'Portfolio of Mateo Delgado Costa, software developer.',
  language: 'Language',
  close: (title: string) => `Close ${title}`,
  nav: 'Sections',
  start: 'Start',
  shutdown: 'Shut down',
  callDisk: 'Call Disqui',
  calmMode: 'Calm mode',
  calmOn: 'Calm mode is on',
  calmOff: 'Turn on calm mode',
  sections: { about: 'About me', technologies: 'Technologies', projects: 'Projects', education: 'Education', contact: 'Contact' },
  warning: {
    title: 'warning',
    lead: 'This portfolio has two faces.',
    calm: 'Calm mode is sober and has no animations.',
    full: 'The full experience is a haunted PC: intense colors, lights, objects in constant motion and a bit of horror. Avoid it if you are sensitive to light or motion.',
    hint: 'Your system asks for less motion: calm mode is the better choice.',
    enterCalm: 'Enter calm mode',
    enterFull: 'Full experience',
    waking: 'waking up',
    loading: 'Starting',
  },
  about: {
    window: 'My Computer', status: 'Scroll down to continue ↓',
    hello: (name: string) => `Hi, I'm ${name} and I build software.`,
    age: 'Age', years: (n: number) => `${n} years old`, degree: 'Degree', state: 'Status',
  },
  tech: { window: 'Control Panel', rebuild: 'Rebuild', count: (n: number) => `${n} categories` },
  projects: {
    window: 'My Projects', count: (n: number) => `${n} objects`, die: "Can't decide which one to open? Let the die choose.",
    web: 'Visit website', repo: 'View repository',
    slow: 'The free server falls asleep: the first load may take a few minutes.',
  },
  die: { roll: 'Roll the die', rolling: 'Rolling…', result: (n: number) => `You got ${n}. Roll again` },
  education: {
    window: 'Setup Wizard', status: 'Do not turn off the student', installing: (what: string) => `Installing ${what}…`,
    left: ' complete · time remaining: a few finals', done: 'Attend the courses', busy: 'Pass the remaining finals',
  },
  contact: {
    window: 'Messenger', status: 'Online', available: 'Available to chat', soon: 'coming soon', profile: 'view profile', pdf: 'open PDF', mail: 'Email', show: 'Show email', copy: 'Copy', copied: 'Copied', cv: 'Résumé',
  },
  note: {
    title: "Don't forget", projects: 'Check out the projects', write: (name: string) => `Write to ${name}`, eye: "Don't look at the eye",
    add: '+ add…', addLabel: 'Add to the note', privacy: 'Not saved or sent',
  },
  scare: { title: 'no way out', text: "This window doesn't want to close. It likes you.", stay: "I'll stay" },
  disk: {
    name: 'Disqui, the assistant', region: 'Assistant', dismiss: 'Dismiss the assistant', back: 'Oh, you came back. Nothing happened.',
    hints: {
      about: 'It looks like you are visiting a portfolio. Need help? Scroll down.',
      technologies: 'Hover over a category and its floor lights up.',
      projects: 'Undecided? Roll the die. I already know the result.',
      education: "It's been at 99% for a while. Don't stare, it gets nervous.",
      contact: 'Write to him. He answers faster than I do.',
    } as Record<string, string>,
    chatter: [
      'cmd.exe has commands that are not listed in the help.',
      'Drag a window by its blue bar. Go on, drag it.',
      'The cube can be solved. I checked.',
      'Stay still for a minute and the pipes come out.',
    ],
    ignored: ['Hello?', 'I know you are there. I can see the cursor.', 'I hold 1.44 MB of resentment.', "Don't eject me again."],
  },
  popups: [
    ['Error 404', 'Rest not found.'], ['NullPointerException', 'It worked on my machine.'],
    ['Recycle Bin', 'Cannot delete: the bug is in use.'], ['git push --force', 'Are you sure? Too late.'],
    ['Updating…', '3 minutes left. Since 2003.'],
  ] as [string, string][],
  cube: {
    loading: 'Loading cube…', error: 'The cube could not be opened: it needs a connection and a browser with WebGL.',
    label: "Rubik's cube. You can also play with the buttons below.",
    solved: 'Solved. Scramble it to start.', scrambling: 'Scrambling…', ready: 'Scrambled. Your turn!',
    unsolved: 'Unsolved. Drag a face to turn it.', win: (time: string) => `Solved in ${time}!`,
    scramble: 'Scramble', reset: 'Reset',
    turn: (face: string, back: boolean) => `Turn ${face} face${back ? ' backwards' : ''}`,
    faces: { U: 'top', D: 'bottom', L: 'left', R: 'right', F: 'front', B: 'back' } as Record<string, string>,
  },
  cmd: {
    input: 'Command', intro: 'Portfolio XP [Version 0.99]\nType "help" to see the commands.\n\n',
    help: `help             this list
whoami           who I am
tech             what I work with
projects         list of projects
open <number>    open a project
contact          my links
go <section>     jump to a section
mode <calm|full>
lang <en|es|pt>
cube             open cubo.exe
date, cls, exit`,
    openHint: 'To see one: open 1', noProject: (n: number) => `No such project. They go from 1 to ${n}.`,
    sections: 'Sections', modeUsage: 'Usage: mode calm | mode full', modeFull: 'Done. Something woke up.', modeCalm: 'Done. All quiet.',
    langUsage: 'Usage: lang en | lang es | lang pt', langDone: 'Done. Now in English.',
    unknown: (text: string) => `"${text}" is not recognized as a command. Try: help`,
    onlyFull: 'That only happens in the full experience. Type: mode full',
    helloCalm: 'Hello.', helloFull: 'Hello. We were waiting for you.', sudo: 'This is Windows. More or less.',
    format: 'Formatting C: … just kidding. My only backup is here.', finals: "99%. Don't ask.", noEye: 'There is no eye here.',
  },
};
export type Messages = typeof en;

const es: Messages = {
  locale: 'es-AR',
  description: 'Portfolio de Mateo Delgado Costa, programador.',
  language: 'Idioma',
  close: (title) => `Cerrar ${title}`,
  nav: 'Secciones',
  start: 'Inicio',
  shutdown: 'Apagar',
  callDisk: 'Llamar a Disqui',
  calmMode: 'Modo tranquilo',
  calmOn: 'Modo tranquilo activado',
  calmOff: 'Activar modo tranquilo',
  sections: { about: 'Presentación', technologies: 'Tecnologías', projects: 'Proyectos', education: 'Formación', contact: 'Contacto' },
  warning: {
    title: 'advertencia',
    lead: 'Este portfolio tiene dos caras.',
    calm: 'El modo tranquilo es sobrio y sin animaciones.',
    full: 'La experiencia completa es una PC embrujada: colores intensos, luces, objetos en movimiento constante y un poco de terror. Evitala si sos sensible a las luces o al movimiento.',
    hint: 'Tu sistema pide menos movimiento: te conviene el modo tranquilo.',
    enterCalm: 'Entrar en modo tranquilo',
    enterFull: 'Experiencia completa',
    waking: 'despertando',
    loading: 'Iniciando',
  },
  about: {
    window: 'Mi PC', status: 'Bajá para seguir ↓',
    hello: (name) => `Hola, soy ${name} y hago programas.`,
    age: 'Edad', years: (n) => `${n} años`, degree: 'Carrera', state: 'Estado',
  },
  tech: { window: 'Panel de control', rebuild: 'Reconstruir', count: (n) => `${n} categorías` },
  projects: {
    window: 'Mis proyectos', count: (n) => `${n} objetos`, die: '¿No sabés cuál abrir? Que decida el dado.',
    web: 'Ir a la web', repo: 'Ver repositorio',
    slow: 'El servidor gratuito se duerme: la primera carga puede tardar unos minutos.',
  },
  die: { roll: 'Tirar el dado', rolling: 'Rodando…', result: (n) => `Salió ${n}. Tirar de nuevo` },
  education: {
    window: 'Asistente de instalación', status: 'No apagues al estudiante', installing: (what) => `Instalando ${what}…`,
    left: ' completado · tiempo restante: unos finales', done: 'Cursar las materias', busy: 'Rendir los finales que faltan',
  },
  contact: {
    window: 'Mensajero', status: 'En línea', available: 'Disponible para charlar', soon: 'próximamente', profile: 'ver perfil', pdf: 'abrir PDF', mail: 'Mail', show: 'Mostrar mail', copy: 'Copiar', copied: 'Copiado', cv: 'CV',
  },
  note: {
    title: 'No olvidar', projects: 'Mirar los proyectos', write: (name) => `Escribirle a ${name}`, eye: 'No mirar al ojo',
    add: '+ agregar…', addLabel: 'Agregar a la nota', privacy: 'No se guarda ni se envía',
  },
  scare: { title: 'no hay salida', text: 'Esta ventana no quiere cerrarse. Le caíste bien.', stay: 'Me quedo' },
  disk: {
    name: 'Disqui, el asistente', region: 'Asistente', dismiss: 'Echar al asistente', back: 'Ah, volviste. No pasó nada.',
    hints: {
      about: 'Parece que estás visitando un portfolio. ¿Te ayudo? Bajá.',
      technologies: 'Pasá el mouse por una categoría y se ilumina su piso.',
      projects: '¿Indeciso? Tirá el dado. Yo ya sé qué va a salir.',
      education: 'Está en 99% hace rato. No lo mires fijo, se pone nervioso.',
      contact: 'Escribile. Contesta más rápido que yo.',
    },
    chatter: [
      'En cmd.exe hay comandos que no figuran en la ayuda.',
      'Arrastrá una ventana por la barra azul. Dale, arrastrala.',
      'El cubo tiene solución. Lo comprobé.',
      'Si te quedás quieto un minuto, salen las tuberías.',
    ],
    ignored: ['¿Hola?', 'Sé que estás ahí. Veo el cursor.', 'Tengo 1,44 MB de rencor.', 'No me vuelvas a expulsar.'],
  },
  popups: [
    ['Error 404', 'Descanso no encontrado.'], ['NullPointerException', 'Funcionaba en mi máquina.'],
    ['Papelera', 'No se pudo borrar: el bug está en uso.'], ['git push --force', '¿Seguro? Ya es tarde.'],
    ['Actualizando…', 'Quedan 3 minutos. Desde 2003.'],
  ],
  cube: {
    loading: 'Cargando cubo…', error: 'No se pudo abrir el cubo: hace falta conexión y un navegador con WebGL.',
    label: 'Cubo Rubik. También se juega con los botones de abajo.',
    solved: 'Armado. Mezclalo para empezar.', scrambling: 'Mezclando…', ready: 'Mezclado. ¡Tu turno!',
    unsolved: 'Desarmado. Arrastrá una cara para girarla.', win: (time) => `¡Lo armaste en ${time}!`,
    scramble: 'Mezclar', reset: 'Reiniciar',
    turn: (face, back) => `Girar cara ${face}${back ? ' al revés' : ''}`,
    faces: { U: 'de arriba', D: 'de abajo', L: 'izquierda', R: 'derecha', F: 'de adelante', B: 'de atrás' },
  },
  cmd: {
    input: 'Comando', intro: 'Portfolio XP [Versión 0.99]\nEscribí "ayuda" para ver los comandos.\n\n',
    help: `ayuda            esta lista
quien            quién soy
tecnologias      con qué trabajo
proyectos        lista de proyectos
abrir <número>   abre un proyecto
contacto         mis enlaces
ir <sección>     salta a una sección
modo <tranquilo|completo>
idioma <en|es|pt>
cubo             abre cubo.exe
fecha, cls, salir`,
    openHint: 'Para ver uno: abrir 1', noProject: (n) => `No existe ese proyecto. Van del 1 al ${n}.`,
    sections: 'Secciones', modeUsage: 'Uso: modo tranquilo | modo completo', modeFull: 'Listo. Algo se despertó.', modeCalm: 'Listo. Todo en calma.',
    langUsage: 'Uso: idioma en | idioma es | idioma pt', langDone: 'Listo. Ahora en español.',
    unknown: (text) => `"${text}" no se reconoce como un comando. Probá con: ayuda`,
    onlyFull: 'Eso solo pasa en la experiencia completa. Escribí: modo completo',
    helloCalm: 'Hola.', helloFull: 'Hola. Te estábamos esperando.', sudo: 'Esto es Windows. Más o menos.',
    format: 'Formateando C: … mentira. Acá está mi único backup.', finals: '99%. No preguntes.', noEye: 'No hay ningún ojo acá.',
  },
};

const pt: Messages = {
  locale: 'pt-BR',
  description: 'Portfólio de Mateo Delgado Costa, programador.',
  language: 'Idioma',
  close: (title) => `Fechar ${title}`,
  nav: 'Seções',
  start: 'Iniciar',
  shutdown: 'Desligar',
  callDisk: 'Chamar o Disqui',
  calmMode: 'Modo tranquilo',
  calmOn: 'Modo tranquilo ativado',
  calmOff: 'Ativar modo tranquilo',
  sections: { about: 'Sobre mim', technologies: 'Tecnologias', projects: 'Projetos', education: 'Formação', contact: 'Contato' },
  warning: {
    title: 'aviso',
    lead: 'Este portfólio tem duas caras.',
    calm: 'O modo tranquilo é sóbrio e sem animações.',
    full: 'A experiência completa é um PC assombrado: cores intensas, luzes, objetos em movimento constante e um pouco de terror. Evite se você é sensível a luzes ou movimento.',
    hint: 'Seu sistema pede menos movimento: o modo tranquilo é a melhor opção.',
    enterCalm: 'Entrar no modo tranquilo',
    enterFull: 'Experiência completa',
    waking: 'acordando',
    loading: 'Iniciando',
  },
  about: {
    window: 'Meu computador', status: 'Role para continuar ↓',
    hello: (name) => `Oi, sou ${name} e faço programas.`,
    age: 'Idade', years: (n) => `${n} anos`, degree: 'Curso', state: 'Situação',
  },
  tech: { window: 'Painel de controle', rebuild: 'Reconstruir', count: (n) => `${n} categorias` },
  projects: {
    window: 'Meus projetos', count: (n) => `${n} objetos`, die: 'Não sabe qual abrir? Deixe o dado decidir.',
    web: 'Ir ao site', repo: 'Ver repositório',
    slow: 'O servidor gratuito adormece: o primeiro carregamento pode levar alguns minutos.',
  },
  die: { roll: 'Jogar o dado', rolling: 'Rolando…', result: (n) => `Deu ${n}. Jogar de novo` },
  education: {
    window: 'Assistente de instalação', status: 'Não desligue o estudante', installing: (what) => `Instalando ${what}…`,
    left: ' concluído · tempo restante: algumas provas finais', done: 'Cursar as matérias', busy: 'Passar nas provas finais que faltam',
  },
  contact: {
    window: 'Mensageiro', status: 'On-line', available: 'Disponível para conversar', soon: 'em breve', profile: 'ver perfil', pdf: 'abrir PDF', mail: 'E-mail', show: 'Mostrar e-mail', copy: 'Copiar', copied: 'Copiado', cv: 'Currículo',
  },
  note: {
    title: 'Não esquecer', projects: 'Ver os projetos', write: (name) => `Escrever para ${name}`, eye: 'Não olhar para o olho',
    add: '+ adicionar…', addLabel: 'Adicionar à nota', privacy: 'Não é salvo nem enviado',
  },
  scare: { title: 'sem saída', text: 'Esta janela não quer fechar. Ela gostou de você.', stay: 'Vou ficar' },
  disk: {
    name: 'Disqui, o assistente', region: 'Assistente', dismiss: 'Dispensar o assistente', back: 'Ah, você voltou. Não aconteceu nada.',
    hints: {
      about: 'Parece que você está visitando um portfólio. Quer ajuda? Role para baixo.',
      technologies: 'Passe o mouse em uma categoria e o andar dela se ilumina.',
      projects: 'Na dúvida? Jogue o dado. Eu já sei o que vai dar.',
      education: 'Está em 99% faz tempo. Não encare, ele fica nervoso.',
      contact: 'Escreva para ele. Responde mais rápido que eu.',
    },
    chatter: [
      'O cmd.exe tem comandos que não aparecem na ajuda.',
      'Arraste uma janela pela barra azul. Vai, arraste.',
      'O cubo tem solução. Eu conferi.',
      'Fique parado por um minuto e os canos aparecem.',
    ],
    ignored: ['Olá?', 'Sei que você está aí. Vejo o cursor.', 'Tenho 1,44 MB de rancor.', 'Não me ejete de novo.'],
  },
  popups: [
    ['Erro 404', 'Descanso não encontrado.'], ['NullPointerException', 'Funcionava na minha máquina.'],
    ['Lixeira', 'Não foi possível excluir: o bug está em uso.'], ['git push --force', 'Tem certeza? Tarde demais.'],
    ['Atualizando…', 'Faltam 3 minutos. Desde 2003.'],
  ],
  cube: {
    loading: 'Carregando cubo…', error: 'Não foi possível abrir o cubo: é preciso ter conexão e um navegador com WebGL.',
    label: 'Cubo mágico. Também dá para jogar com os botões abaixo.',
    solved: 'Montado. Embaralhe para começar.', scrambling: 'Embaralhando…', ready: 'Embaralhado. Sua vez!',
    unsolved: 'Desmontado. Arraste uma face para girá-la.', win: (time) => `Você montou em ${time}!`,
    scramble: 'Embaralhar', reset: 'Reiniciar',
    turn: (face, back) => `Girar face ${face}${back ? ' ao contrário' : ''}`,
    faces: { U: 'de cima', D: 'de baixo', L: 'esquerda', R: 'direita', F: 'da frente', B: 'de trás' },
  },
  cmd: {
    input: 'Comando', intro: 'Portfolio XP [Versão 0.99]\nDigite "ajuda" para ver os comandos.\n\n',
    help: `ajuda            esta lista
quem             quem sou
tecnologias      com o que trabalho
projetos         lista de projetos
abrir <número>   abre um projeto
contato          meus links
ir <seção>       vai para uma seção
modo <tranquilo|completo>
idioma <en|es|pt>
cubo             abre cubo.exe
data, cls, sair`,
    openHint: 'Para ver um: abrir 1', noProject: (n) => `Esse projeto não existe. Vão de 1 a ${n}.`,
    sections: 'Seções', modeUsage: 'Uso: modo tranquilo | modo completo', modeFull: 'Pronto. Algo acordou.', modeCalm: 'Pronto. Tudo calmo.',
    langUsage: 'Uso: idioma en | idioma es | idioma pt', langDone: 'Pronto. Agora em português.',
    unknown: (text) => `"${text}" não é reconhecido como um comando. Tente: ajuda`,
    onlyFull: 'Isso só acontece na experiência completa. Digite: modo completo',
    helloCalm: 'Oi.', helloFull: 'Oi. Estávamos esperando você.', sudo: 'Isto é Windows. Mais ou menos.',
    format: 'Formatando C: … mentira. Meu único backup está aqui.', finals: '99%. Não pergunte.', noEye: 'Não há nenhum olho aqui.',
  },
};

const messages: Record<Lang, Messages> = { en, es, pt };
const STORAGE_KEY = 'portfolio-lang';

export const isLang = (value: unknown): value is Lang => typeof value === 'string' && Object.hasOwn(messages, value);

function stored(): Lang {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLang(value) ? value : 'en';
  } catch {
    return 'en';
  }
}

let current = stored();
const listeners = new Set<() => void>();
let bindings: { node: WeakRef<Node>; apply: (node: Node) => void }[] = [];

export const lang = () => current;
/** Textos en el idioma actual. */
export const m = () => messages[current];
export const tr = (text: Localized) => text[current];
export const onLangChange = (listener: () => void) => { listeners.add(listener); };

/** Aplica un texto ahora y cada vez que cambia el idioma, mientras el nodo exista. */
export function bind<N extends Node>(node: N, apply: (node: N) => void) {
  apply(node);
  bindings.push({ node: new WeakRef<Node>(node), apply: apply as (node: Node) => void });
}

function paintDocument() {
  document.documentElement.lang = current === 'pt' ? 'pt-BR' : current;
  document.querySelector('meta[name="description"]')?.setAttribute('content', m().description);
}
paintDocument();

export function setLang(next: Lang) {
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch { /* Sin almacenamiento, el idioma dura lo que dure la visita. */ }
  paintDocument();
  bindings = bindings.filter(({ node, apply }) => {
    const target = node.deref();
    if (target) apply(target);
    return target !== undefined;
  });
  listeners.forEach((listener) => listener());
}

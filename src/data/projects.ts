import type { Localized } from '../i18n';

export interface Project {
  name: string;
  summary: Localized;
  description: Localized;
  tech: string[];
  /** Solo repositorios públicos: uno privado le da 404 a quien visita. */
  repo?: string;
  web?: string;
  videos?: { label: Localized; url: string }[];
  /** El backend usa un plan gratuito que se duerme y tarda en responder la primera vez. */
  slowStart?: boolean;
}

export const projects: Project[] = [
  {
    name: 'AulaQuest',
    summary: { en: 'Gamified learning platform', es: 'Plataforma educativa gamificada', pt: 'Plataforma educacional gamificada' },
    description: {
      en: 'A learning platform that turns a course into a game, with experience points, coins, rankings and challenges. It is a university project built by several teams: microservices behind an API gateway, connected through Kafka and brought together in a single frontend. I worked on the roadmap service, the path each student follows, which uses Neo4j.',
      es: 'Una plataforma educativa que convierte la cursada en un juego, con experiencia, monedas, rankings y desafíos. Es un proyecto de la facultad hecho entre varios equipos: microservicios detrás de un API gateway, conectados con Kafka y reunidos en un frontend unificado. Yo participé en el servicio de roadmap, el camino que recorre cada estudiante, que usa Neo4j.',
      pt: 'Uma plataforma educacional que transforma o curso em um jogo, com experiência, moedas, rankings e desafios. É um projeto da faculdade feito por várias equipes: microsserviços atrás de um API gateway, conectados com Kafka e reunidos em um front-end unificado. Eu participei do serviço de roadmap, o caminho que cada estudante percorre, que usa Neo4j.',
    },
    tech: ['Java 21', 'Spring Boot', 'Microservices', 'API Gateway', 'Kafka', 'Neo4j', 'PostgreSQL', 'Flyway', 'Docker', 'GitHub Actions'],
    videos: [
      { label: { en: 'What is AulaQuest? (video)', es: '¿Qué es AulaQuest? (video)', pt: 'O que é o AulaQuest? (vídeo)' }, url: 'https://youtu.be/KdUW7zKKMUc' },
      { label: { en: 'Full presentation (video)', es: 'Presentación completa (video)', pt: 'Apresentação completa (vídeo)' }, url: 'https://youtu.be/gnN83pAGz1g' },
    ],
  },
  {
    name: 'Monolith Tower',
    summary: { en: 'Logic puzzle', es: 'Puzle de lógica', pt: 'Quebra-cabeça de lógica' },
    description: {
      en: 'A logic puzzle about rebuilding a tower from 36 hexagonal pieces: touching faces must share a figure but not a color. The server generates towers that can always be solved, validates every move and saves your games.',
      es: 'Un puzle de lógica: hay que reconstruir una torre con 36 piezas hexagonales, donde las caras que se tocan comparten figura pero no color. El servidor genera torres que siempre tienen solución, valida cada jugada y guarda tus partidas.',
      pt: 'Um quebra-cabeça de lógica: é preciso reconstruir uma torre com 36 peças hexagonais, em que as faces que se tocam têm a mesma figura, mas não a mesma cor. O servidor gera torres que sempre têm solução, valida cada jogada e salva suas partidas.',
    },
    tech: ['Java 21', 'Spring Boot', 'Spring Security', 'JWT', 'PostgreSQL', 'Flyway', 'Angular', 'Docker', 'Playwright', 'GitHub Actions'],
    web: 'https://mateodelgadocosta.github.io/monolith-tower/',
    slowStart: true,
  },
  {
    name: 'Mortal Path',
    summary: { en: 'Turn-based board game', es: 'Juego de mesa por turnos', pt: 'Jogo de tabuleiro por turnos' },
    description: {
      en: 'A turn-based board game: four clans race along a cursed path, fight for territory and face the Warden at the end. You play against bots, and the server resolves every die, trap and battle.',
      es: 'Un juego de mesa por turnos: cuatro clanes corren por un camino maldito, pelean por el territorio y enfrentan al Warden al final. Se juega contra bots, y el servidor resuelve cada dado, trampa y combate.',
      pt: 'Um jogo de tabuleiro por turnos: quatro clãs correm por um caminho amaldiçoado, lutam por território e enfrentam o Warden no final. Você joga contra bots, e o servidor resolve cada dado, armadilha e combate.',
    },
    tech: ['Java 21', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Flyway', 'Angular', 'SCSS', 'Testcontainers', 'Docker', 'GitHub Actions'],
    web: 'https://mateodelgadocosta.github.io/mortal-path/',
    slowStart: true,
  },
  {
    name: 'Pokémon TCG',
    summary: { en: 'Online card game', es: 'Juego de cartas en línea', pt: 'Jogo de cartas on-line' },
    description: {
      en: 'A digital version of the Pokémon card game, with deck building and real-time matches between two players. It began as a university team project, and I kept developing it afterwards.',
      es: 'Una versión digital del juego de cartas Pokémon, con armado de mazos y partidas en tiempo real entre dos jugadores. Empezó como trabajo en equipo de la facultad y después lo seguí por mi cuenta.',
      pt: 'Uma versão digital do jogo de cartas Pokémon, com montagem de baralhos e partidas em tempo real entre dois jogadores. Começou como trabalho em equipe da faculdade e depois continuei por conta própria.',
    },
    tech: ['Java 21', 'Spring Boot', 'WebSocket', 'JWT', 'PostgreSQL', 'Angular', 'RxJS', 'Tailwind CSS', 'Three.js', 'Cypress'],
    web: 'https://mateodelgadocosta.github.io/tpi-pokemon-continue/',
    slowStart: true,
  },
  {
    name: 'OBS Translator',
    summary: { en: 'Live subtitles for streams', es: 'Subtítulos en vivo para streams', pt: 'Legendas ao vivo para streams' },
    description: {
      en: 'An OBS Studio script that listens to your microphone, turns speech into text and shows it translated between English and Spanish in real time. It switches between GPU, CPU and an offline engine depending on what the PC can handle.',
      es: 'Un script para OBS Studio que escucha el micrófono, pasa la voz a texto y la muestra traducida entre inglés y español en tiempo real. Cambia entre GPU, CPU y un motor sin conexión según lo que aguante la PC.',
      pt: 'Um script para o OBS Studio que escuta o microfone, transforma a fala em texto e a mostra traduzida entre inglês e espanhol em tempo real. Alterna entre GPU, CPU e um motor off-line conforme o que o PC aguenta.',
    },
    tech: ['Python', 'OBS Studio', 'Faster-Whisper', 'Vosk', 'NumPy'],
    repo: 'https://github.com/MateoDelgadoCosta/OBS-translator-irt',
  },
  {
    name: 'Blue Bull',
    summary: { en: 'Energy drink website', es: 'Web de una bebida energética', pt: 'Site de uma bebida energética' },
    description: {
      en: 'A website for a fictional energy drink, with its flavors and sponsored athletes. It was the final project of a course and one of my first websites.',
      es: 'La web de una bebida energética ficticia, con sus sabores y sus atletas. Fue el proyecto final de un curso y una de mis primeras páginas.',
      pt: 'O site de uma bebida energética fictícia, com seus sabores e atletas. Foi o projeto final de um curso e uma das minhas primeiras páginas.',
    },
    tech: ['HTML', 'SCSS', 'Bootstrap'],
    repo: 'https://github.com/MateoDelgadoCosta/blue-bull',
    web: 'https://mateodelgadocosta.github.io/blue-bull/',
  },
];

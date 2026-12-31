import { svg } from './dom';

const colors: Record<string, string> = {
  k: '#14061F', b: '#245EDC', l: '#8FB6FF', g: '#3C9A2E', m: '#FF2E93',
  a: '#B6FF3B', y: '#FFE600', o: '#D9A400', c: '#FFF4DC', r: '#C1121F', s: '#8A8172',
};

// Cada letra es un píxel; el punto es transparente.
const maps = {
  pc: ['............', '.kkkkkkkkkk.', '.kbbbbbbbbk.', '.kbllbbbbbk.', '.kblbbmmbbk.', '.kbbbbmmbbk.', '.kbbbbbbbbk.', '.kkkkkkkkkk.', '....kssk....', '..kkkkkkkk..', '..kcccccck..', '..kkkkkkkk..'],
  pyramid: ['............', '.....kk.....', '....krrk....', '....kkkk....', '...kyyyyk...', '...kkkkkk...', '..kaaaaaak..', '..kkkkkkkk..', '.kbbbbbbbbk.', '.kkkkkkkkkk.', 'kmmmmmmmmmmk', 'kkkkkkkkkkkk'],
  folder: ['............', '.kkkk.......', 'kyyyyk......', 'kyyyyykkkkk.', 'koooooooooyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kooooooooook', '.kkkkkkkkkk.'],
  cap: ['............', '.....kk.....', '...kkbbkk...', '.kkbbbbbbkk.', 'kbbbbbbbbbbk', '.kkbbbbbbkk.', '..kkkbbkkk..', '..kbbkkbbky.', '..kbbbbbbky.', '...kbbbbk.y.', '....kkkk.yyy', '............'],
  chat: ['............', '..kk....kk..', '.kggk..kbbk.', '.kggk..kbbk.', '..kk....kk..', '.kggk..kbbk.', 'kggggkkbbbbk', 'kggggkkbbbbk', 'kggggkkbbbbk', 'kggggkkbbbbk', '.kkkk..kkkk.', '............'],
  terminal: ['............', 'kkkkkkkkkkkk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkakkkkkkkkk', 'kkkakkkkkkkk', 'kkakkaaakkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkk', 'ssssssssssss', '............'],
  floppy: ['kkkkkkkkkkk.', 'kbbccccckbbk', 'kbbccckckbbk', 'kbbccckckbbk', 'kbbccccckbbk', 'kbbbbbbbbbbk', 'kbbbbbbbbbbk', 'kbccccccccbk', 'kbcsssssscbk', 'kbccccccccbk', 'kbcsssscccbk', 'kkkkkkkkkkkk'],
  bin: ['............', '...kkkkkk...', '.kkllllllkk.', '.kcccccccck.', '.kkkkkkkkkk.', '.klcklcklck.', '.klcklcklck.', '.klcklcklck.', '.klcklcklck.', '..klckcklk..', '..kllllllk..', '...kkkkkk...'],
  error: ['...kkkkkk...', '..krrrrrrk..', '.krrrrrrrrk.', 'krrcrrrrcrrk', 'krrccrrccrrk', 'krrrccccrrrk', 'krrrrccrrrrk', 'krrrccccrrrk', 'krrccrrccrrk', '.krcrrrrcrk.', '..krrrrrrk..', '...kkkkkk...'],
  alert: ['.....kk.....', '....kyyk....', '....kyyk....', '...kyyyyk...', '...kykkyk...', '..kyykkyyk..', '..kyykkyyk..', '.kyyykkyyyk.', '.kyyyyyyyyk.', 'kyyyykkyyyyk', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk'],
  hourglass: ['kkkkkkkkkkkk', '.kcccccccck.', '..kcccccck..', '..kyyyyyyk..', '...kyyyyk...', '....kyyk....', '....kcyk....', '...kccyck...', '..kccyyyck..', '..kccyyyck..', '.kyyyyyyyyk.', 'kkkkkkkkkkkk'],
  cursor: ['k...........', 'kk..........', 'kck.........', 'kcck........', 'kccck.......', 'kcccck......', 'kccccck.....', 'kcccccck....', 'kcccckkkk...', 'kckkcck.....', 'kk.kcck.....', '....kkk.....'],
  mail: ['............', '............', 'kkkkkkkkkkkk', 'kkcccccccckk', 'kckcccccckck', 'kcckcccckcck', 'kccckcckccck', 'kcckckkckcck', 'kckcccccckck', 'kkcccccccckk', 'kkkkkkkkkkkk', '............'],
  cube: ['.....kk.....', '...kkcckk...', '.kkcckkcckk.', 'kcckccccckck', 'krkkcccckkbk', 'krrrkkkkbbbk', 'kkrrrkkbbbkk', 'krkkrkkbkkbk', 'krrrkkkkbbbk', '.kkrrkkbbkk.', '...kkkkkk...', '.....kk.....'],
};
export type IconName = keyof typeof maps;

export function icon(name: IconName, size = 32): SVGSVGElement {
  // Un solo trazo por color: con un rectángulo por píxel la página tenía miles de elementos.
  const strokes: Record<string, string> = {};
  maps[name].forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [pixels, color] = run;
      strokes[color!] = `${strokes[color!] ?? ''}M${run.index} ${y}h${pixels.length}v1h-${pixels.length}z`;
    }
  });
  const paths = Object.entries(strokes).map(([color, d]) => `<path fill="${colors[color]}" d="${d}"/>`).join('');
  return svg(`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${paths}</svg>`);
}

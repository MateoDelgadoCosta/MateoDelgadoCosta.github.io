import {
  siAngular, siApachekafka, siApachemaven, siCplusplus, siCucumber, siCypress, siDocker, siFlyway, siGit,
  siGithubactions, siGnubash, siHibernate, siJavascript, siJunit5, siLuau, siNeo4j, siNginx,
  siOpenapiinitiative, siOpenjdk, siPostgresql, siPython, siReactivex, siRoblox, siSass, siSpring,
  siSpringboot, siSpringsecurity, siTailwindcss, siThreedotjs, siTypescript, siVitest,
} from 'simple-icons';
import { technologies } from '../data/technologies';
import { svg } from '../dom';

// Nombre usado en data/technologies.ts → logo (simple-icons, CC0). Las que no tienen logo no vuelan.
const logos: Record<string, { path: string }> = {
  Java: siOpenjdk, TypeScript: siTypescript, JavaScript: siJavascript, Python: siPython, 'C++': siCplusplus,
  Luau: siLuau, Bash: siGnubash, 'Spring Boot': siSpringboot, 'Spring Security': siSpringsecurity,
  'Spring Cloud': siSpring, JPA: siHibernate, Kafka: siApachekafka, OpenAPI: siOpenapiinitiative,
  Angular: siAngular, RxJS: siReactivex, 'Tailwind CSS': siTailwindcss,
  SCSS: siSass, PostgreSQL: siPostgresql, Neo4j: siNeo4j, Flyway: siFlyway, JUnit: siJunit5,
  Cucumber: siCucumber, Vitest: siVitest, Cypress: siCypress, Git: siGit, Docker: siDocker,
  'GitHub Actions': siGithubactions, Maven: siApachemaven, Nginx: siNginx, Roblox: siRoblox, 'Three.js': siThreedotjs,
};

/** Solo vuelan los logos de tecnologías que figuran en el portfolio, con el color de su piso. */
export const logoFlyers = technologies.flatMap(({ color, items }) => items.flatMap((name) => {
  const logo = logos[name];
  return logo ? [() => svg(`
    <svg class="logo" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="8" fill="#14061F" stroke="${color}" stroke-width="2"/>
      <path transform="translate(8 8)" fill="#FFF4DC" d="${logo.path}"/>
    </svg>`)] : [];
}));

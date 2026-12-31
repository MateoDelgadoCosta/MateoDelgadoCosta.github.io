import type { Localized } from '../i18n';

export interface TechCategory {
  name: Localized;
  color: string;
  items: string[];
}

// Un piso de la pirámide por categoría, de la base a la punta.
export const technologies: TechCategory[] = [
  { name: { en: 'Languages', es: 'Lenguajes', pt: 'Linguagens' }, color: '#d62fa6', items: ['Java', 'TypeScript', 'JavaScript', 'Python', 'C#', 'C++', 'Luau', 'Bash'] },
  { name: { en: 'Backend', es: 'Backend', pt: 'Back-end' }, color: '#6d31d2', items: ['Spring Boot', 'Spring Security', 'Spring Cloud', 'JPA', 'Kafka', 'WebSocket', 'OpenAPI'] },
  { name: { en: 'Frontend', es: 'Frontend', pt: 'Front-end' }, color: '#2f83d6', items: ['Angular', 'RxJS', 'Tailwind CSS', 'SCSS'] },
  { name: { en: 'Databases', es: 'Bases de datos', pt: 'Bancos de dados' }, color: '#2fd69a', items: ['PostgreSQL', 'Neo4j', 'H2', 'Flyway'] },
  { name: { en: 'Testing', es: 'Testing', pt: 'Testes' }, color: '#5ad62f', items: ['JUnit', 'Mockito', 'Testcontainers', 'Cucumber', 'Vitest', 'Cypress'] },
  { name: { en: 'Tools', es: 'Herramientas', pt: 'Ferramentas' }, color: '#d6c02f', items: ['Git', 'Docker', 'GitHub Actions', 'Maven', 'Nginx'] },
  { name: { en: 'Games and 3D', es: 'Juegos y 3D', pt: 'Jogos e 3D' }, color: '#d62f2f', items: ['Roblox', 'Three.js'] },
];

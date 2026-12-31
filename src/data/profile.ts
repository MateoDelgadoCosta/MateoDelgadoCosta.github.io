import type { Localized } from '../i18n';

// Datos personales. Un enlace vacío se muestra como "coming soon" en Contacto.
export const profile = {
  name: 'Mateo',
  fullName: 'Mateo Delgado Costa',
  age: 22,
  career: {
    en: 'University Technical Degree in Programming',
    es: 'Tecnicatura Universitaria en Programación',
    pt: 'Curso Técnico Universitário em Programação',
  } satisfies Localized,
  status: {
    en: 'A few final exams away from graduating',
    es: 'Me quedan unos finales para recibirme',
    pt: 'Faltam algumas provas finais para me formar',
  } satisfies Localized,
  /**
   * Mail al revés y en base64, para que los bots no lo lean en el código. Para cambiarlo:
   * node -e "console.log(btoa([...process.argv[1]].reverse().join('')))" tu@mail
   */
  mailCode: 'bW9jLmxpYW1nQGF0c2xlZG9ldGFt',
  links: {
    github: 'https://github.com/MateoDelgadoCosta',
    linkedin: 'https://ar.linkedin.com/in/mateodelgadocosta',
    /** Ruta a un PDF dentro de public/, por ejemplo "/cv.pdf". */
    cv: '',
  },
};

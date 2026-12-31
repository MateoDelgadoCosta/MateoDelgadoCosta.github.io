import { profile } from './data/profile';

/** Arma la dirección recién cuando alguien la pide, para que no figure como texto en el sitio. */
export const revealMail = () => [...atob(profile.mailCode)].reverse().join('');

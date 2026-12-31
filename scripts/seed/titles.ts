import { placeholder } from './helpers';

/**
 * What each title in the team means, and how the three differ, from Zakon o
 * računovodstvu, članovi 15 to 18, read on 31.12.2026. The act knows neither
 * "glavni" nor "ovlašćeni računovođa": it leaves the first to the firm and
 * speaks of professional titles where people say the second.
 *
 * The mark in front keeps each sentence off the site until Veljko has read
 * it. To publish one, he deletes the mark.
 */
export const TITLES = {
  ovlasceni: {
    sr: placeholder(
      'Profesionalno zvanje u računovodstvu, koje se stiče kod strukovne organizacije, a ne u firmi. Broj je članski broj u toj organizaciji.',
    ),
    was: 'šta je ovlašćeni računovođa',
  },
  glavni: {
    sr: placeholder(
      'Odgovara za to da su knjige tačne i da izveštaji i prijave odu na vreme. Školu i iskustvo za taj posao propisuje firma svojim aktom.',
    ),
    was: 'šta radi glavni računovođa',
  },
  knjigovodja: {
    sr: placeholder(
      'Unosi račune, izvode i druge isprave u poslovne knjige i javlja kada neka isprava nedostaje.',
    ),
    was: 'šta radi knjigovođa',
  },
} as const;

export const TITLES_EXPLAINED = {
  sr: [
    placeholder(
      'Knjigovođa unosi isprave u poslovne knjige. Računovođa iz tih knjiga sastavlja finansijske izveštaje i za njih odgovara. U razgovoru se te dve reči često mešaju, i zakon ih ne razdvaja: govori o licu koje je odgovorno za vođenje poslovnih knjiga i sastavljanje finansijskih izveštaja, a školu i iskustvo za to lice propisuje firma svojim aktom.',
    ),
    placeholder(
      'Ovlašćeni računovođa je profesionalno zvanje. Stiče se kod strukovne organizacije, a ne u firmi. Zvanje je važno kada knjige poveravate drugome: firma koja vodi knjige drugima mora da ima dozvolu, da bude upisana u Registar pružalaca računovodstvenih usluga i da ima najmanje jednog stalno zaposlenog sa takvim zvanjem.',
    ),
    placeholder(
      'Registar vodi APR i javan je. Pre nego što nekome poverite knjige, proverite da li je u njemu.',
    ),
  ],
  was: 'objašnjenje razlike između knjigovođe',
} as const;

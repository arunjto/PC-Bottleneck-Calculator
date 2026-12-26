import type { Locale } from '@/i18n-config';
import { IGDB_COVER_IDS } from '@/lib/igdb-cover-ids';

/** Covers taken from an official press kit: embark-studios.com/press and satisfactorygame.com/press. */
const PRESS_KIT_CREDITS: Record<string, string> = {
  'arc-raiders': '© Embark Studios AB',
  satisfactory: '© Coffee Stain Studios AB',
};

const igdbCoverIds = new Set(IGDB_COVER_IDS);

/** The IGDB credit is shown only while the site uses covers from IGDB. */
export const USES_IGDB_COVERS = igdbCoverIds.size > 0;

/**
 * 300×400 WebP in /public/images/games, or null when the game gets the generated card.
 * IGDB covers are added and removed with scripts/fetch-igdb-covers.mjs.
 */
export function getGameCover(id: string): { src: string; credit: string } | null {
  const credit = PRESS_KIT_CREDITS[id] ?? (igdbCoverIds.has(id) ? 'IGDB.com' : null);
  return credit ? { src: `/images/games/${id}.webp`, credit } : null;
}

const ARTWORK_NOTE: Record<Locale, { igdb: string; text: string; contact: string }> = {
  en: { igdb: 'Cover images from', text: 'Game names, logos and artwork belong to their publishers, who do not sponsor or endorse this site. Rights holder?', contact: 'Contact us' },
  it: { igdb: 'Copertine da', text: 'Nomi, loghi e immagini dei giochi appartengono ai rispettivi editori, che non sponsorizzano né approvano questo sito. Sei titolare dei diritti?', contact: 'Contattaci' },
  fr: { igdb: 'Jaquettes :', text: 'Les noms, logos et visuels des jeux appartiennent à leurs éditeurs, qui ne sponsorisent ni n’approuvent ce site. Vous êtes ayant droit ?', contact: 'Contactez-nous' },
  de: { igdb: 'Coverbilder von', text: 'Spielnamen, Logos und Grafiken gehören den jeweiligen Publishern, die diese Website weder sponsern noch unterstützen. Sind Sie Rechteinhaber?', contact: 'Kontakt aufnehmen' },
  es: { igdb: 'Portadas de', text: 'Los nombres, logotipos e imágenes de los juegos pertenecen a sus editores, que no patrocinan ni respaldan este sitio. ¿Eres titular de los derechos?', contact: 'Contáctanos' },
  ru: { igdb: 'Обложки:', text: 'Названия, логотипы и изображения игр принадлежат их издателям, которые не спонсируют и не одобряют этот сайт. Вы правообладатель?', contact: 'Свяжитесь с нами' },
};

export function getArtworkNote(lang: Locale) {
  return ARTWORK_NOTE[lang] ?? ARTWORK_NOTE.en;
}

import type { Locale } from '@/i18n-config';

export interface GameCoverAsset {
  /** 300×450 WebP in /public/images/games. */
  src: string;
  /** Official press kit the file was taken from. Keep this current so a cover can be traced or removed. */
  source: string;
  copyright: string;
}

/**
 * Only add a cover when the publisher offers the artwork to press or media and its terms do not
 * exclude a site that runs ads. Games without an entry get the generated card in GameCover.
 */
export const GAME_COVERS: Record<string, GameCoverAsset> = {
  'arc-raiders': {
    src: '/images/games/arc-raiders.webp',
    source: 'https://www.embark-studios.com/press',
    copyright: '© Embark Studios AB',
  },
  satisfactory: {
    src: '/images/games/satisfactory.webp',
    source: 'https://www.satisfactorygame.com/press',
    copyright: '© Coffee Stain Studios AB',
  },
};

const ARTWORK_NOTE: Record<Locale, { text: string; contact: string }> = {
  en: { text: 'Game names, logos and artwork belong to their publishers, who do not sponsor or endorse this site. Rights holder?', contact: 'Contact us' },
  it: { text: 'Nomi, loghi e immagini dei giochi appartengono ai rispettivi editori, che non sponsorizzano né approvano questo sito. Sei titolare dei diritti?', contact: 'Contattaci' },
  fr: { text: 'Les noms, logos et visuels des jeux appartiennent à leurs éditeurs, qui ne sponsorisent ni n’approuvent ce site. Vous êtes ayant droit ?', contact: 'Contactez-nous' },
  de: { text: 'Spielnamen, Logos und Grafiken gehören den jeweiligen Publishern, die diese Website weder sponsern noch unterstützen. Sind Sie Rechteinhaber?', contact: 'Kontakt aufnehmen' },
  es: { text: 'Los nombres, logotipos e imágenes de los juegos pertenecen a sus editores, que no patrocinan ni respaldan este sitio. ¿Eres titular de los derechos?', contact: 'Contáctanos' },
  ru: { text: 'Названия, логотипы и изображения игр принадлежат их издателям, которые не спонсируют и не одобряют этот сайт. Вы правообладатель?', contact: 'Свяжитесь с нами' },
};

export function getArtworkNote(lang: Locale) {
  return ARTWORK_NOTE[lang] ?? ARTWORK_NOTE.en;
}

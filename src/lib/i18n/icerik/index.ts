import { de } from './de';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { ja } from './ja';
import { ko } from './ko';
import { pt } from './pt';
import type { CeviriDili, Icerik } from './tur';

export type { CeviriDili, Icerik };
export const ICERIK: Record<CeviriDili, Icerik> = { de, es, fr, it, pt, ja, ko };

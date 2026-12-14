// Temas de ejemplo. Cada archivo de esta carpeta exporta un "paquete" con la pregunta de investigación,
// los papers simulados y el estado inicial de la demo; data.js elige uno (?tema=<id> › localStorage › DEFAULT_TOPIC).
// Para agregar un tema: copiar un paquete existente, cambiar su id y registrarlo aquí.
import mss from './mss.js';
import seDefectos from './se-defectos.js';
import sePruebas from './se-pruebas.js';
import cgRender from './cg-render.js';
import cloudAutoescalado from './cloud-autoescalado.js';
import bioProteinas from './bio-proteinas.js';
import mlPeft from './ml-peft.js';
import mlFederado from './ml-federado.js';
import dsImputacion from './ds-imputacion.js';

const LIST = [mss, seDefectos, sePruebas, cgRender, cloudAutoescalado, bioProteinas, mlPeft, mlFederado, dsImputacion];

export const TOPICS = Object.fromEntries(LIST.map((t) => [t.id, t]));
export const DEFAULT_TOPIC = 'mss';

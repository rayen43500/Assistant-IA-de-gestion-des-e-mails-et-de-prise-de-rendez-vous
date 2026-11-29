import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Dossier backend/data, résolu à partir de ce fichier (et non du répertoire courant) :
 * les mêmes fichiers sont utilisés que le serveur soit lancé depuis la racine (npm start),
 * depuis backend/ ou dans le conteneur Docker.
 */
export const BACKEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(BACKEND_DIR, 'data');
export const dataFile = (name) => path.join(DATA_DIR, name);

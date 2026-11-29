/**
 * Assistant RAG : découpage, recherche BM25 et ancrage des réponses dans les documents.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, chunkText, buildIndex, search } from '../src/services/ragService.js';
import { DEFAULT_MEDICAL_DOCUMENTS } from '../src/config/defaultKnowledge.js';

const passages = DEFAULT_MEDICAL_DOCUMENTS.flatMap((d, i) => chunkText(d.content).map((text, j) => ({ id: `${i}:${j}`, title: d.title, text })));
const index = buildIndex(passages);
const topTitle = (q) => search(index, q)[0]?.title;

describe('Moteur de recherche RAG', () => {
  test('normalisation : accents, casse, mots vides et pluriels', () => {
    assert.deepEqual(tokenize('Les TARIFS de l’Échographie'), tokenize('tarif echographie'));
    assert.ok(!tokenize('quels sont les horaires').includes('les'));
  });

  test('découpage des longs documents en passages', () => {
    const long = Array.from({ length: 30 }, (_, i) => `Phrase numéro ${i} du protocole.`).join(' ');
    const chunks = chunkText(long, 200);
    assert.ok(chunks.length > 1);
    assert.ok(chunks.every((c) => c.length <= 230));
  });

  test('chaque question retrouve le bon document certifié', () => {
    assert.equal(topTitle('Quels sont les tarifs de consultation ?'), 'Grille Tarifaire et Conventions CNAM 2026');
    assert.equal(topTitle('combien coûte un ECG'), 'Grille Tarifaire et Conventions CNAM 2026');
    assert.equal(topTitle('Est-ce remboursé par la CNAM ?'), 'Grille Tarifaire et Conventions CNAM 2026');
    assert.equal(topTitle('Quelle est la procédure SAMU en cas de douleur thoracique ?'), 'Protocole d’Urgence et Redirection SAMU 190');
    assert.equal(topTitle('posologie atorvastatine'), 'Ordonnance Type : Bilan Cardiovasculaire & Statines');
    assert.equal(topTitle('faut-il signer un consentement pour le doppler'), 'Fiche d’Information & Consentement Éclairé pour Écho-Doppler');
    assert.equal(topTitle('adresse et téléphone du cabinet'), 'Horaires d’Ouverture et Coordonnées du Cabinet');
  });

  test('aucun résultat pour une question hors base (pas d’invention)', () => {
    assert.equal(search(index, 'quelle est la capitale du Japon').length, 0);
    // « patient », « rendez-vous »… sont trop génériques : pas de protocole SAMU pour une simple demande de RDV
    assert.equal(search(index, 'Un patient demande un rendez-vous jeudi à 13h').length, 0);
  });
});

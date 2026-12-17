# Campagne de tests qualité ISO/IEC 25010

- Date : 2026-12-14T19:47:32.803Z
- Environnement : Node v24.14.1 · win32 x64 · poste local
- Commande : `node quality/run-all.js `

| Couche | Caractéristique ISO 25010 | Outil | Statut | Résultat mesuré | Preuve |
|---|---|---|---|---|---|
| unit | 6.1 Aptitude fonctionnelle · 6.5 Fiabilité · 6.7 Maintenabilité | node:test (unitaires + intégration MongoDB + fiabilité) + couverture native | ✅ OK | 128/128 tests réussis, 0 échec(s) — couverture lignes 72.77 %, branches 67.92 %, fonctions 69.80 % (seuils 70/60/60) | reports/unit.log, reports/backend-lcov.info |
| python | 6.1 Aptitude fonctionnelle · 6.7 Maintenabilité | pytest + pytest-cov + FastAPI TestClient (service IA) | ✅ OK | 20 réussis, 0 échec(s) — couverture 81 % | reports/python.log, reports/pytest-junit.xml |
| lint | 6.6 Sécurité (SAST) · 6.7 Maintenabilité | ESLint 9 + eslint-plugin-security + règles de complexité | ✅ OK | 98 fichiers analysés — 0 erreur(s), 41 avertissement(s) dont 34 fonction(s) de complexité > 20 | reports/eslint.json |
| dup | 6.7 Maintenabilité | jscpd (duplication de code) | ✅ OK | 0.63 % de lignes dupliquées (seuil 10 %), 11 clone(s) | reports/jscpd/ |
| sca | 6.6 Sécurité (SCA) | npm audit + pip-audit | ✅ OK | backend : 0 critique, 0 haute, 0 modérée · frontend : 0 critique, 0 haute, 0 modérée · ai-service : 0 vulnérabilité(s) | reports/npm-audit-*.json, reports/pip-audit.json |
| sast | 6.6 Sécurité (SAST) | Bandit (service IA Python) | ✅ OK | 0 problème(s) de sévérité moyenne ou haute | reports/bandit.json |
| api | 6.1 Aptitude fonctionnelle · 6.3 Compatibilité (contrat) · 6.6 Sécurité | Postman / Newman | ✅ OK | 46 requêtes, 101/101 assertions réussies | reports/newman.html, reports/newman-junit.xml |
| e2e | 6.1 Aptitude fonctionnelle · 6.3 Compatibilité (Chromium, Firefox, mobile) · 6.4 Facilité d’utilisation | Playwright + axe-core | ✅ OK | 27 réussis, 0 échec(s), 0 instable(s), 2 ignoré(s) — accessibilité : 0 critique exigé, 2 règle(s) « serious » à corriger | reports/e2e-html/index.html, reports/e2e-junit.xml, reports/axe-*.json |
| perf | 6.2 Efficacité de performance | autocannon (charge HTTP, 20 connexions simultanées) | ✅ OK | 6 parcours de lecture : pire p97,5 = 142 ms (seuil 500 ms) · connexion bcrypt : p97,5 = 561 ms (seuil 2000 ms), 0 erreur(s) | reports/perf-results.json |
| dast | 6.6 Sécurité (DAST) | Sondes OWASP Top 10 sur l’application en marche | ✅ OK | 17/17 contrôles conformes | reports/dast-probe.json |
| zap | 6.6 Sécurité (DAST) | OWASP ZAP baseline (Docker) | ✅ OK | 1 alerte(s), dont 0 de risque élevé | reports/zap-report.html |
| portability | 6.8 Portabilité | Docker Compose | ✅ OK | configuration valide, build des images réussi | reports/portability.log |

## Conformité ISO/IEC 25010 (cahier des charges, §6)

| Caractéristique | Exigence vérifiée | Couches exécutées | Verdict |
|---|---|---|---|
| 6.1 Aptitude fonctionnelle | Règles métier, API et parcours utilisateurs : 100 % des tests réussis | unit, python, api, e2e | ✅ Conforme |
| 6.2 Efficacité de performance | Lectures : p97,5 < 500 ms sous 20 utilisateurs simultanés, 0 erreur | perf | ✅ Conforme |
| 6.3 Compatibilité | ≥ 2 navigateurs (Chromium, Firefox) + mobile ; contrat d’API respecté | e2e, api | ✅ Conforme |
| 6.4 Facilité d’utilisation | Parcours réussis, 0 violation d’accessibilité critique (axe-core, WCAG) | e2e | ✅ Conforme |
| 6.5 Fiabilité | Panne de la base, accès concurrents, requêtes rejouées : aucune perte ni doublon | unit | ✅ Conforme |
| 6.6 Sécurité | 0 vulnérabilité critique/haute (SCA), 0 problème moyen/haut (SAST), contrôles OWASP conformes, 0 alerte ZAP élevée | lint, sca, sast, dast, zap | ✅ Conforme |
| 6.7 Maintenabilité | Couverture ≥ 70 % des lignes, duplication < 10 %, 0 erreur d’analyse statique | unit, python, lint, dup | ✅ Conforme |
| 6.8 Portabilité | Configuration Docker Compose valide, build des images reproductible | portability | ✅ Conforme |

Toutes les valeurs ci-dessus sont extraites des sorties réelles des outils (journaux bruts dans `quality/reports/*.log`).

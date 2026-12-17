# DulceShop

Plateforme e-commerce full-stack : React (Vite) + Spring Boot + MySQL.

## Technologies

- Backend : Spring Boot 4, Spring Security (JWT + OAuth2 Google/GitHub), JPA, Flyway, Spring Mail
- Frontend : React, Vite, Vitest, oxlint
- Base de données : MySQL (production), H2 en mémoire (profil `dev` / `test`)

## Démarrage rapide (développement)

Prérequis : JDK 21, Node.js 20+, Maven Wrapper fourni.

```bash
# Backend avec H2 en mémoire
cd backend
$env:JWT_SECRET = "une-valeur-locale-longue-et-non-versionnee"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"

# Frontend
cd frontend
npm install
npm run dev
```

Le site est disponible sur `http://localhost:5173` (utiliser `localhost`, pas `127.0.0.1`, à cause du CORS).
Le backend répond sur `http://localhost:8080`.

### Profils

| Profil | Base | Migrations | Usage |
| --- | --- | --- | --- |
| `dev` | H2 en mémoire | désactivées (`ddl-auto=create-drop`) | développement local sans MySQL |
| `test` | H2 en mémoire | désactivées | tests automatisés |
| défaut | MySQL | Flyway | production / Docker Compose |

## Variables d'environnement

Aucune valeur sensible n'est versionnée. Copier les variables ci-dessous dans un `.env` local ignoré ou dans les secrets GitHub.

| Variable | Rôle |
| --- | --- |
| `JWT_SECRET` | clé de signature JWT (obligatoire) |
| `JWT_EXPIRATION_MS` | durée de vie du JWT |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | accès MySQL |
| `CORS_ALLOWED_ORIGIN` | origine autorisée du frontend |
| `FRONTEND_BASE_URL` | URL de retour après connexion OAuth2 |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`, `MAIL_ENABLED` | SMTP (MailHog par défaut en local) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | connexion Google |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | connexion GitHub |
| `UPLOAD_DIR` | dossier des images produit |
| `SWAGGER_ENABLED` | active Swagger UI |

Les boutons Google/GitHub appellent directement `/oauth2/authorization/google` et `/oauth2/authorization/github`.
Un compte existant est rattaché par e-mail ; sinon un compte client est créé.

## Tests et qualité

```bash
cd backend && .\mvnw.cmd test
cd frontend && npm test
cd frontend && npx oxlint src
cd frontend && npm run build
```

Les avertissements `oxlint` préexistants sont acceptés ; le critère est zéro erreur.

## Branches de travail

- `feature/email-service` : réinitialisation de mot de passe et notifications
- `feature/recommendations` : recommandations « Vous aimerez aussi »
- `feature/oauth2-login` : connexion Google/GitHub
- `chore/cleanup` : suppression des mocks et profil H2

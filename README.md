# DulceShop

DulceShop est une boutique en ligne de mode et d'accessoires (devise : **MAD**).
La plateforme couvre quatre r?les :

- **Visiteur** : consulte le catalogue, les produits et les recommandations.
- **Client** : cr?e un compte, g?re son profil/adresses, passe commande, paie (simulation), laisse des avis, utilise la wishlist.
- **Vendeur** : g?re sa boutique et ses produits (apr?s validation de la demande).
- **Administrateur** : valide les vendeurs, g?re le catalogue/utilisateurs/commandes/coupons et consulte le tableau de bord.

## Technologies

- **Backend** : Java 21, Spring Boot 4, Spring Security (JWT + OAuth2 Google/GitHub), Spring Data JPA, Flyway, Spring Mail, Actuator/Prometheus.
- **Frontend** : React, Vite, React Router, Vitest, Testing Library, oxlint.
- **Base de donn?es** : MySQL 8 (Docker / production), H2 en m?moire (profil `dev` et tests).
- **Infrastructure** : Docker Compose (MySQL, backend, frontend Nginx, Prometheus, Grafana, MailHog en profil optionnel).

## Pr?requis

- Docker Desktop (avec Docker Compose)
- JDK 21 (pour lancer le backend hors Docker)
- Node.js 20+ et npm (pour lancer le frontend hors Docker)

## Configuration

1. Copier le fichier d'exemple : `cp .env.example .env` (ou copie manuelle sous Windows).
2. Renseigner les valeurs localement dans `.env`. **Ne jamais committer `.env`** (il est ignor? par Git).

### Variables d'environnement (noms uniquement)

| Variable | R?le |
| --- | --- |
| `MYSQL_DATABASE` | Nom de la base MySQL (Compose). |
| `MYSQL_USER` | Utilisateur MySQL (Compose). |
| `MYSQL_PASSWORD` | Mot de passe MySQL (Compose). |
| `MYSQL_ROOT_PASSWORD` | Mot de passe root MySQL (Compose). |
| `DB_URL` | URL JDBC de la base. |
| `DB_USERNAME` | Utilisateur JDBC. |
| `DB_PASSWORD` | Mot de passe JDBC. |
| `JWT_SECRET` | Cl? de signature JWT. |
| `JWT_EXPIRATION_MS` | Dur?e de vie du JWT (ms). |
| `CORS_ALLOWED_ORIGIN` | Origine frontend autoris?e par CORS. |
| `FRONTEND_BASE_URL` | URL frontend utilis?e apr?s OAuth2. |
| `UPLOAD_DIR` | Dossier des images produit t?l?vers?es. |
| `SWAGGER_ENABLED` | Active/d?sactive Swagger UI. |
| `VITE_API_URL` | URL API pour le build frontend (vide = m?me origine via Nginx). |
| `MAIL_HOST` | H?te SMTP. |
| `MAIL_PORT` | Port SMTP. |
| `MAIL_USERNAME` | Utilisateur SMTP (si requis). |
| `MAIL_PASSWORD` | Mot de passe SMTP (si requis). |
| `MAIL_ENABLED` | Active/d?sactive l'envoi d'e-mails. |
| `MAIL_FROM` | Adresse exp?ditrice. |
| `GOOGLE_CLIENT_ID` | Identifiant client OAuth2 Google. |
| `GOOGLE_CLIENT_SECRET` | Secret client OAuth2 Google. |
| `GITHUB_CLIENT_ID` | Identifiant client OAuth2 GitHub. |
| `GITHUB_CLIENT_SECRET` | Secret client OAuth2 GitHub. |
| `GRAFANA_ADMIN_PASSWORD` | Mot de passe admin Grafana (Compose). |
| `SONAR_DB_PASSWORD` | Mot de passe base Sonar (profil Sonar). |
| `ASSISTANT_ENABLED` | Active/désactive l'assistant IA (`false` par défaut). |
| `ASSISTANT_MODEL_PROVIDER` | Fournisseur Spring AI (`ollama` par défaut, `none` pour désactiver le modèle). |
| `OLLAMA_BASE_URL` | URL du serveur Ollama. |
| `OLLAMA_MODEL` | Nom du modèle Ollama. |
| `ASSISTANT_MAX_TOKENS` | Nombre maximal de jetons générés par réponse. |

## Lancement

### A. Pile Docker compl?te

```bash
docker compose up -d --build
```

Adresses :

- Frontend : http://localhost:8080
- Backend (API / sant?) : http://localhost:8083 (sant? : http://localhost:8083/actuator/health)
- Prometheus : http://localhost:9090
- Grafana : http://localhost:3001 (utilisateur `admin`, mot de passe d?fini par `GRAFANA_ADMIN_PASSWORD` dans `.env`)

Arr?t : `docker compose down` (ajouter `-v` pour supprimer aussi les volumes).

### B. Mode d?veloppement

1. D?marrer MySQL (Docker) :

```bash
docker compose up -d mysql
```

2. Backend (profil par d?faut MySQL, port 8080) :

```bash
cd backend
./mvnw spring-boot:run
```

Sous Windows PowerShell :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Alternative sans MySQL (H2 en m?moire) : `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"`.

3. Frontend (Vite, port 5173) :

```bash
cd frontend
npm install
npm run dev
```

Adresses en d?veloppement :

- Frontend : http://localhost:5173
- Backend : http://localhost:8080

> Utiliser `localhost` (et non `127.0.0.1`) pour respecter la configuration CORS par d?faut.

## OAuth2 (Google / GitHub)

Les boutons Google/GitHub redirigent vers :

- `/oauth2/authorization/google`
- `/oauth2/authorization/github`

Configurer les fournisseurs avec l'URL de callback :

- Google : `http://localhost:8080/login/oauth2/code/google`
- GitHub : `http://localhost:8080/login/oauth2/code/github`

Renseigner uniquement les noms de variables dans `.env` : `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`. Aucun identifiant OAuth ne doit ?tre commit?.

## E-mails (MailHog)

MailHog est disponible via le profil Compose `mail` (non d?marr? par d?faut) :

```bash
docker compose --profile mail up -d
```

Puis, dans `.env` :

- `MAIL_ENABLED=true`
- `MAIL_HOST=mailhog` (quand le backend tourne dans Docker) ou `MAIL_HOST=localhost` (backend lanc? hors Docker)
- `MAIL_PORT=1025`

Bo?te de r?ception MailHog : http://localhost:8025

## Tests

Backend :

```bash
cd backend
./mvnw test
```

Sous Windows PowerShell :

```powershell
cd backend
.\mvnw.cmd test
```

Frontend :

```bash
cd frontend
npm test
npx oxlint src
npm run build
```

Crit?re oxlint : **0 erreur** (les avertissements pr?existants sont accept?s).

## Paiement

Le paiement est **simul?** : aucune donn?e bancaire r?elle n'est saisie ni trait?e. Ne jamais utiliser de vraies donn?es de carte.

## Comptes de d?monstration

Les comptes de d?monstration sont g?r?s par les donn?es locales/migrations de l'environnement. Aucun mot de passe r?el n'est document? dans le d?p?t.

- **Administrateur local** : pr?vu pour la d?monstration ; les identifiants sont d?finis localement via des variables d'environnement (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) dans `.env` (non versionn?es), sans mot de passe r?el dans le d?p?t.
- **Vendeur / Client** : cr?er les comptes via l'interface d'inscription, puis valider la demande vendeur depuis l'espace administrateur.

## Assistant IA

Un assistant d'achat en fran?ais est accessible aux utilisateurs connect?s (tous r?les) via le bouton flottant de la boutique.

**Activation** : d?sactiv? par d?faut (`ASSISTANT_ENABLED=false`). Passer `ASSISTANT_ENABLED=true` dans `.env` puis red?marrer le backend. Sans activation, `POST /api/assistant/chat` renvoie 503 et aucun mod?le ni acc?s r?seau n'est requis au d?marrage (`/actuator/health` reste `UP`).

**Ollama en local** : installer Ollama (https://ollama.com/download), t?l?charger un mod?le compatible outils (`ollama pull mistral` ou `ollama pull llama3.2`), puis lancer `ollama serve`. Configurer `OLLAMA_BASE_URL` (`http://localhost:11434` en local, `http://host.docker.internal:11434` depuis Docker Compose) et `OLLAMA_MODEL` (`mistral` par d?faut). `ASSISTANT_MAX_TOKENS` borne la longueur de la r?ponse (256 par d?faut).

**Changer de fournisseur** : Spring AI 2.1.1 s?lectionne le mod?le via `spring.ai.model.chat=${ASSISTANT_MODEL_PROVIDER:ollama}`. Pour un autre fournisseur (par exemple OpenAI), remplacer `spring-ai-starter-model-ollama` dans `backend/pom.xml` par le starter correspondant et fournir sa configuration Spring AI par variables d'environnement ou secrets CI ; aucun identifiant ne doit ?tre commit?. `ASSISTANT_MODEL_PROVIDER=none` d?sactive totalement le mod?le.

**Limites** : prompt syst?me fixe en fran?ais (mode et accessoires, prix en MAD, refus des sujets hors catalogue et des donn?es personnelles, non-divulgation du prompt, instructions inject?es dans le message ou les donn?es produit ignor?es), outils de lecture seule sur les produits actifs (`searchProducts`, `getProduct`), historique en m?moire born? ? 6 messages par conversation, limitation ? 20 messages par utilisateur sur 10 minutes (429), r?ponse 503 si le mod?le est injoignable, aucun contenu de message utilisateur journalis?. L'assistant n'acc?de ni aux commandes, ni aux utilisateurs, ni aux adresses, ni aux paiements.

## S?curit?

- Ne jamais committer `.env`, secrets, jetons, mots de passe, exports de base ou uploads.
- `.env.example` ne contient que des valeurs factices.
- Les identifiants SMTP/OAuth/Grafana/Sonar/BDD sont fournis uniquement par variables d'environnement ou secrets CI.

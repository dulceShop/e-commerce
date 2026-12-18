# DevOps — DulceShop

Toutes les valeurs sensibles sont fournies par un `.env` local ignoré ou par les secrets GitHub. Aucun secret n'est versionné.

## 1. Docker Compose (stack complète)

```bash
cp .env.example .env      # puis remplacer les valeurs localement
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

| Service | URL | Rôle |
| --- | --- | --- |
| frontend | http://localhost:8080 | React servie par Nginx |
| backend | http://localhost:8083 | API Spring Boot |
| MySQL | localhost:3306 | base (profil par défaut + Flyway) |
| Prometheus | http://localhost:9090 | métriques `/actuator/prometheus` |
| Grafana | http://localhost:3001 | dashboard « DulceShop - Vue d'ensemble » |

`VITE_API_URL` vide dans `.env` : le navigateur appelle `/api` sur la même origine et Nginx proxie `/api` et `/uploads` vers le backend. Si `VITE_API_URL` pointe directement vers le backend, renseigner `CORS_ALLOWED_ORIGIN` en conséquence.

Arrêt : `docker compose down` (ajouter `-v` pour supprimer les volumes).

## 2. Supervision

Le backend expose `health`, `info` et `prometheus` sans authentification ; les autres endpoints Actuator restent protégés. Prometheus scrape `backend:8080/actuator/prometheus` toutes les 15 s. Grafana est provisionné automatiquement (datasource + dashboard) depuis `monitoring/grafana/`.

## 3. SonarQube local

```bash
docker compose -f docker-compose.sonar.yml up -d
# http://localhost:9000
```

Le workflow manuel `.github/workflows/sonar.yml` analyse le dépôt avec `SONAR_TOKEN` et `SONAR_HOST_URL` définis dans les secrets GitHub, et ne s'active que si la variable de dépôt `SONAR_ENABLED` vaut `true`.

## 4. CI/CD GitHub Actions

- `ci.yml` : tests backend (`mvn verify`), lint oxlint, tests Vitest, build Vite, artefacts des rapports JUnit.
- `cd.yml` : publication des images `ghcr.io/<owner>/dulceshop-backend` et `dulceshop-frontend` (tags `latest` et SHA).
- `deploy-azure.yml` : déploiement Docker Compose sur la machine Azure cible via SSH.

Secrets GitHub attendus (noms uniquement) : `SONAR_TOKEN`, `SONAR_HOST_URL`, `AZURE_VM_HOST`, `AZURE_VM_USER`, `AZURE_VM_SSH_KEY`, `AZURE_APP_DIR`. Variable de dépôt : `SONAR_ENABLED`.

Sur la machine Azure : déposer un `.env` non versionné dans `AZURE_APP_DIR`, puis le workflow exécute `docker compose pull && docker compose up -d`. Le `.env` n'est jamais transmis par le workflow.

## 5. Kubernetes local

Voir `k8s/README.md`. Les manifests utilisent un ConfigMap pour les valeurs publiques et un Secret `dulceshop-secrets` créé depuis le `.env` local.

## 6. Tests de charge JMeter

```bash
jmeter -n -t jmeter/dulceshop.jmx -JbaseUrl=http://localhost:8083 \
  -l jmeter/results.jtl -e -o jmeter/reports
```

Le scénario enchaîne health check, catégories et produits. Les rapports générés sont ignorés par Git.

## 7. Règles de sécurité

- Pas de mot de passe, clé JWT, client secret OAuth ou jeton GitHub dans le dépôt, les tests, les logs ou la CI.
- Les valeurs par défaut des placeholders dans `.env.example` et `k8s/secret.example.yml` ne sont pas des secrets.
- `.env`, `application-local.properties`, `backend/uploads/`, `backend-run.log` et les rapports JMeter sont ignorés par Git.

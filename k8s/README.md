# Kubernetes local

Manifests pour un cluster local (kind, minikube, Docker Desktop). Les images sont publiées par le workflow `cd.yml`.

## 1. Secret (jamais versionné)

Créer le secret à partir du `.env` local ignoré par Git :

```bash
kubectl create namespace dulceshop
kubectl -n dulceshop create secret generic dulceshop-secrets --from-env-file=.env
```

`k8s/secret.example.yml` est un modèle avec placeholders uniquement ; ne pas l'appliquer tel quel.

## 2. Déploiement

```bash
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/mysql.yml
kubectl apply -f k8s/backend.yml
kubectl apply -f k8s/frontend.yml
kubectl apply -f k8s/ingress.yml

kubectl -n dulceshop rollout status deployment/mysql
kubectl -n dulceshop rollout status deployment/backend
kubectl -n dulceshop get pods
```

Accès : `http://dulceshop.local` (ajouter `127.0.0.1 dulceshop.local` au fichier hosts si besoin, ou utiliser le port forwarding fourni par le cluster local).

## 3. Notes

- Le backend est déployé en 1 réplica : Flyway exécute les migrations au démarrage. Passer à 2 réplicas après migration.
- Si les images GHCR sont privées, créer `ghcr-credentials` et décommenter `imagePullSecrets` dans `backend.yml` / `frontend.yml`.
- Les secrets OAuth2, SMTP, JWT et MySQL sont lus depuis `dulceshop-secrets`, jamais depuis les manifests.

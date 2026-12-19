# Scénario JMeter

Parcours catalogue en lecture seule : health check, catégories, produits. Aucun identifiant ni secret n'est nécessaire.

## Exécution

```bash
jmeter -n -t jmeter/dulceshop.jmx \
  -JbaseUrl=http://localhost:8083 \
  -l jmeter/results.jtl -e -o jmeter/reports
```

`-JbaseUrl` permet de cibler le backend Compose (`http://localhost:8083`), Kubernetes (`http://dulceshop.local`) ou un environnement de recette. Par défaut le scénario utilise `http://localhost:8083`.

Les fichiers `results.jtl` et `reports/` sont ignorés par Git.

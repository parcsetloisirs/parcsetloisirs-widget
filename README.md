# Widget « badge de parc » - Parcs &amp; Loisirs

Badge embarquable qui affiche la **note** et le **nombre d'avis** d'un parc de loisirs,
avec un lien vers sa fiche sur [parcsetloisirs.fr](https://www.parcsetloisirs.fr).

À mettre sur le site d'un parc, d'un hôtel, d'un office de tourisme ou d'un blog.

## Intégration

```html
<a href="https://www.parcsetloisirs.fr/parc/akoatys" data-psl-park="akoatys" rel="noopener">
  Akoatys - avis et note sur Parcs &amp; Loisirs
</a>
<script src="https://cdn.jsdelivr.net/gh/USER/parcsetloisirs-widget@v1/widget.js" async></script>
```

Remplacez `akoatys` par le slug du parc (celui de l'URL `parcsetloisirs.fr/parc/<slug>`) **dans le
`href` ET dans `data-psl-park`**. Un seul `<script>` suffit même avec plusieurs badges.

### Options (attributs du `<a>`)

| Attribut         | Valeurs                | Défaut                          | Rôle                                  |
| ---------------- | ---------------------- | ------------------------------- | ------------------------------------- |
| `href`           | URL de la fiche        | -                               | **le backlink** (mettre l'URL fiche)  |
| `data-psl-park`  | slug du parc           | -                               | **obligatoire**                       |
| `data-psl-theme` | `light` \| `dark`      | `light`                         | thème de la carte                     |
| `data-psl-photo` | `true` \| `false`      | `true`                          | affiche la photo du parc (si dispo)   |
| `data-psl-api`   | URL                    | `https://www.parcsetloisirs.fr` | base d'API (tests / self-host)        |

## Comment ça marche

- Le script lit le slug, appelle l'API publique
  `GET https://www.parcsetloisirs.fr/api/widget/park/<slug>` (CORS ouvert, réponse cachée 1 h)
  et rend une carte.
- Le **visuel est isolé en Shadow DOM** : aucun conflit avec le CSS du site hôte.
- Aucune dépendance, ~3 Ko, chargement asynchrone.

## Données renvoyées par l'API

```json
{
  "ok": true,
  "slug": "akoatys",
  "name": "Akoatys",
  "city": "L'Étang-Salé-les-Bains",
  "category": "Parcs Aquatiques",
  "rating": 4.5,
  "ratingMax": 5,
  "reviews": 23,
  "image": "https://www.parcsetloisirs.fr/media/parcs/…webp",
  "url": "https://www.parcsetloisirs.fr/parc/akoatys"
}
```

## Développement local

```bash
# Démarrer le projet parcsetloisirs-next (API sur http://localhost:3001), puis :
npx serve demo        # ou ouvrir demo/index.html
```
La démo bascule automatiquement `data-psl-api` sur `http://localhost:3001` en local.

## Publication (jsDelivr)

Pousser le repo sur GitHub, créer un tag (`v1`, `v1.0.0`), puis le CDN sert le fichier :

```
https://cdn.jsdelivr.net/gh/USER/parcsetloisirs-widget@v1/widget.js
```

## Licence

MIT © parcsetloisirs.fr

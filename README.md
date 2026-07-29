# Coach 360

Coach 360 est un MVP d'application web personnelle pour triathlète amateur. Elle aide à organiser sport, nutrition, récupération et tendances de données afin de proposer des repas concrets avec quantités en unités françaises.

L'application n'est pas un médecin, ni un diététicien diplômé. En cas de douleur persistante, malaise, fatigue inhabituelle, trouble alimentaire, perte de poids rapide ou situation médicale particulière, il faut demander l'avis d'un professionnel de santé.

## Fonctionnalités MVP

- Profil utilisateur complet: objectif, poids, sports, préférences, exclusions, plan nutritionnel de référence.
- Planning d'entraînement prévu/réalisé, avec calories Garmin facultatives.
- Données quotidiennes de récupération: sommeil, VFC, Body Battery, stress, poids, fatigue, douleurs, motivation.
- Journal alimentaire avec aliments, quantités, état cru/cuit, estimation calories/macros, photo locale et favoris.
- Assistant nutritionnel en français: portions, poids cru/cuit, compléments, adaptation à la séance du jour et du lendemain, alternatives et reste de journée.
- Tableau de bord avec Recharts: poids et moyenne 7 jours, volume d'entraînement, sommeil/VFC, calories/macros, fatigue et motivation.
- Bilan hebdomadaire: prévu/réalisé, poids, récupération, alimentation, séances sous-alimentées, signaux de fatigue, 3 recommandations.
- Architecture prête pour Supabase, OpenAI et import Garmin futur, sans connexion Garmin directe dans ce MVP.

## Arborescence et conception

- [Arborescence](docs/arborescence.md)
- [Schéma de base de données](docs/schema-base-de-donnees.md)
- [Maquettes textuelles](docs/maquettes-textuelles.md)
- [SQL Supabase](supabase/schema.sql)

## Installation simple

```bash
pnpm install
pnpm dev
```

Ouvrir ensuite `http://localhost:3000`.

Pour ouvrir l'app depuis un iPhone connecté au même Wi-Fi:

```bash
pnpm dev:phone
```

Puis ouvrir Safari sur l'iPhone avec l'adresse du Mac:

```text
http://ADRESSE-IP-DU-MAC:3000
```

L'adresse IP du Mac se trouve dans Réglages Système > Wi-Fi > Détails > Adresse IP.

Si `pnpm` n'est pas reconnu, installer pnpm une fois:

```bash
npm install -g pnpm
```

Puis relancer:

```bash
pnpm install
pnpm dev
```

Évite de mélanger `npm install` et `pnpm install` dans ce projet. Il a été préparé avec pnpm.

## Variables d'environnement

Créer un fichier `.env.local` en copiant `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
OPENAI_NUTRITION_MODEL=gpt-4o-mini
```

Ne jamais envoyer `.env.local` sur GitHub. Le fichier `.gitignore` protège déjà ce fichier.

Sans variable Supabase, l'application reste utilisable en mode démonstration local. Sans `OPENAI_API_KEY`, l'assistant utilise le moteur local déterministe.

## Supabase

1. Créer un projet Supabase.
2. Exécuter `supabase/schema.sql` dans l'éditeur SQL.
3. Vérifier que le bucket privé `meal-photos` existe.
4. Ajouter `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans `.env.local`.

Le schéma active RLS pour que chaque utilisateur ne lise et n'écrive que ses données.

## OpenAI

L'API `/api/nutrition` appelle OpenAI si `OPENAI_API_KEY` est présent. Le moteur local produit toujours un brouillon de sécurité avec les règles suivantes:

- pas de déficit calorique agressif;
- calories Garmin retenues partiellement seulement;
- tendances sur plusieurs jours privilégiées;
- poids cru/cuit systématiquement distingués;
- réponse en aliments et portions concrètes.

## Garmin

Garmin n'est pas connecté dans cette version. La préparation se trouve dans:

- `lib/integrations/garmin.ts`;
- les champs `external_source`, `external_activity_id`, `external_payload` de `training_sessions`.

## Tests

```bash
pnpm test
```

Les tests couvrent les règles nutritionnelles essentielles et le bilan hebdomadaire.

## Déploiement Vercel

Avant de pousser sur GitHub:

```bash
pnpm deploy:check
```

Si tout passe:

1. Créer un dépôt GitHub vide, par exemple `coach-360`.
2. Dans ce dossier, initialiser Git et pousser le projet:

```bash
git init
git add .
git commit -m "Initial Coach 360 MVP"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/coach-360.git
git push -u origin main
```

3. Dans Vercel, cliquer sur **Add New > Project**.
4. Importer le dépôt `coach-360`.
5. Laisser Vercel détecter Next.js.
6. Ajouter les variables d'environnement:

```bash
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
OPENAI_API_KEY
OPENAI_NUTRITION_MODEL
```

7. Cliquer sur **Deploy**.

Pour Supabase Auth, ajouter l'URL Vercel dans les URL de redirection autorisées du projet Supabase.

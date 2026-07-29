# Schéma de Base de Données

Le fichier de référence exécutable est `supabase/schema.sql`.

## Tables principales

| Table | Rôle |
| --- | --- |
| `profiles` | Profil utilisateur, objectifs, préférences, plan nutritionnel |
| `training_sessions` | Séances prévues et réalisées, calories Garmin facultatives |
| `recovery_entries` | Sommeil, VFC, stress, Body Battery, fatigue, motivation |
| `meal_entries` | Repas par date et type de repas |
| `meal_items` | Aliments et quantités par repas, poids cru/cuit distingué |
| `favorite_meals` | Repas favoris réutilisables |
| `favorite_meal_items` | Composition des repas favoris |
| `nutrition_recommendations` | Réponses de l’assistant et contexte utilisé |
| `weekly_reports` | Bilans hebdomadaires générés |

## Principes

- Chaque table métier est reliée à `auth.users` par `user_id`.
- Les politiques RLS limitent la lecture et l’écriture au propriétaire de la donnée.
- Les photos sont stockées dans le bucket Supabase `meal-photos`.
- Les calories Garmin sont conservées comme information, mais ne sont pas compensées automatiquement à 100 %.
- Les champs `external_source`, `external_activity_id` et `external_payload` préparent Garmin sans le connecter dans le MVP.

## Unités

- Poids utilisateur: kilogrammes.
- Taille: centimètres.
- Aliments: grammes ou millilitres.
- Durée sportive et sommeil: minutes.
- Calories: kilocalories.
- Macronutriments: grammes.
- Les aliments doivent préciser `raw_or_cooked`: `raw`, `cooked` ou `not_applicable`.

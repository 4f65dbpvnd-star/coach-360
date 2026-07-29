# Arborescence Coach 360

```text
coach-360/
  app/
    api/
      nutrition/route.ts        API assistant nutritionnel, avec OpenAI si configure
      weekly-report/route.ts    API de bilan hebdomadaire
    globals.css                 Styles globaux Tailwind
    layout.tsx                  Enveloppe Next.js
    page.tsx                    MVP mobile-first
  components/
    Coach360App.tsx             Interface principale
    MetricCard.tsx              Carte compacte de mesure
    NutritionAssistant.tsx      Conversation et recommandations repas
    ChartsPanel.tsx             Graphiques Recharts
    EntryForms.tsx              Formulaires entraînement, repas, récupération
    WeeklyReport.tsx            Synthèse hebdomadaire
  lib/
    demo-data.ts                Données de démonstration françaises
    nutrition.ts                Calculs énergie, macros, recommandations concrètes
    types.ts                    Types métier partagés
    weekly-report.ts            Génération du bilan hebdomadaire
    supabase/
      client.ts                 Client Supabase côté navigateur
    integrations/
      garmin.ts                 Contrat futur pour import Garmin
  supabase/
    schema.sql                  Schéma, RLS et stockage photos de repas
  tests/
    nutrition.test.ts           Tests du moteur nutrition
    weekly-report.test.ts       Tests du bilan hebdomadaire
  README.md                     Installation, variables d’environnement, déploiement
```

## Intention d’architecture

- **Le MVP fonctionne en mode démonstration** avec des données locales afin de pouvoir tester l’expérience sans compte Supabase ni clé OpenAI.
- **Supabase est prêt** pour l’authentification, les tables métier et le stockage des photos de repas.
- **OpenAI est branchable** via `OPENAI_API_KEY`; sans clé, l’assistant utilise un moteur déterministe local.
- **Garmin n’est pas intégré directement**. Les tables et les types prévoient toutefois des champs `external_source` et `external_activity_id` pour un import futur.
- **Les recommandations restent alimentaires et concrètes**: portions, poids cru/cuit, compléments, adaptation à l’entraînement et garde-fous santé.

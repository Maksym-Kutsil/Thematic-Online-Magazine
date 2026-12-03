# Карта GoF-патернів

Цей файл — джерело правди про те, де і навіщо застосовано кожен патерн. Оновлювати
кожного разу, коли патерн додається або змінюється; коментар на UML-діаграмі класів
має відповідати цій таблиці.

| Патерн | Категорія | Де застосовано | Статус |
|---|---|---|---|
| Singleton | Creational | `AppConfig` (`apps/api/src/common/config/app-config.ts`) — приватний конструктор + статичний `getInstance()`, без DI-контейнера | реалізовано |
| Factory Method | Creational | `ContentFactory`/`ContentCreator` family (`apps/api/src/modules/articles/content/`) — produces `ArticleView` for article/quiz/poll/gallery; `AccessPolicyFactory` (`apps/api/src/modules/subscriptions/access-policy/`) — produces `AccessPolicy` for Free/Premium | реалізовано |
| Builder | Creational | `SpecialIssueBuilder` + `SpecialIssueDirector` (`apps/api/src/modules/issues/builder/`) — складає `SpecialIssueBlueprint` для «Журналу місяця» крок за кроком | реалізовано |
| Composite | Structural | `ContentNode` (`apps/api/src/common/composite/`) + `ArticleNode` (leaf), `RubricNode`/`IssueNode`/`CollectionNode` (composites) — uniform tree over `Issue`→`Rubric`→`Article` and `Collection`→`Article` | реалізовано |
| Proxy | Structural | `PremiumContentProxy` (`apps/api/src/modules/articles/content/premium-content-proxy.ts`) — guards the real `ArticleView`, returns a teaser (no body/media) when `AccessPolicy` denies access, without ever invoking the real view | реалізовано |
| Decorator | Structural | `ArticleViewDecorator` (base) + `AdInjectingDecorator`, `SponsorLabelDecorator` (`apps/api/src/modules/articles/content/`) — stack over any `ArticleView`, incl. a `PremiumContentProxy` | реалізовано |
| Adapter | Structural | `SocialShareAdapter` (Target, `apps/api/src/modules/articles/share/`) + `FacebookShareAdapter`/`XShareAdapter`/`TelegramShareAdapter` wrapping incompatible `*SdkClient` adaptees | реалізовано |
| State | Behavioural | `ArticleLifecycle` (Context) + `DraftState`/`ReviewState`/`PublishedState`/`ArchivedState` (`apps/api/src/modules/articles/lifecycle/`) — draft → review → published → archived, invalid transitions throw `InvalidArticleTransitionError` | реалізовано |
| Strategy | Behavioural | `AccessPolicy` (Free/Premium, from Factory Method step) + `RecommendationStrategy` (`SameCategoryRecommendationStrategy`/`MostPopularRecommendationStrategy` via `RecommendationEngine`) + `AdSelectionStrategy` (`RandomAdSelectionStrategy`/`PlacementMatchAdSelectionStrategy` via `AdSelector`) | реалізовано |
| Observer | Behavioural | `NotificationCenter` (Subject) + `EmailNotificationObserver`/`InAppNotificationObserver`/`PushNotificationObserver` (`apps/api/src/modules/notifications/observer/`) — новий випуск, ексклюзив, акції партнерів, активація підписки | реалізовано |
| Chain of Responsibility | Behavioural | `CommentModerationHandler` (`apps/api/src/modules/comments/moderation/`) — `SpamKeywordHandler` → `ProfanityHandler` → `LinkHandler`, falls through to auto-approve | реалізовано |
| Template Method | Behavioural | `InteractiveResultCalculator` (`apps/api/src/modules/interactive/template-method/`) — fixed validate→tally→determineResult skeleton; `PollResultCalculator` (vote tally) and `QuizResultCalculator` (score→tier) override only the two varying steps | реалізовано |

## Ключовий сценарій «разом»

`ArticleReadingService.read()`:

```
Factory (створення контенту) → Strategy (визначення політики доступу)
  → Proxy (перевірка доступу до ексклюзиву) → Decorator (реклама/спонсорська мітка)
```

Цей сценарій демонструє, як патерни з різних категорій (creational, structural,
behavioural) співпрацюють в одному виклику, а не існують ізольовано.

## SOLID / GRASP — нотатки

Доповнювати цей розділ по мірі реалізації: які принципи SOLID і патерни GRASP
(Information Expert, Creator, Controller, Low Coupling, High Cohesion, Polymorphism,
Protected Variations) явно простежуються в конкретних класах/модулях.

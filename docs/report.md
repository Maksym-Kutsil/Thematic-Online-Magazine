<div class="titlepage">

<p class="tp-center tp-bold">МІНІСТЕРСТВО ОСВІТИ І НАУКИ УКРАЇНИ<br>
НАЦІОНАЛЬНИЙ УНІВЕРСИТЕТ «ЛЬВІВСЬКА ПОЛІТЕХНІКА»</p>

<p class="tp-center">Інститут комп'ютерних технологій, автоматики та метрології<br>
Кафедра «Комп'ютеризовані системи автоматики»</p>

<p class="tp-center"><img src="images/lp-logo.png" alt="Логотип Львівської політехніки" class="tp-logo"></p>

<p class="tp-center tp-bold">Звіт</p>
<p class="tp-center">про виконання курсової роботи<br>
з дисципліни «Документування програмного забезпечення та шаблони проектування»</p>

<p class="tp-right"><b>Виконав:</b><br>
студент групи ІР-42<br>
Куціль М. Ю.<br>
<b>Прийняв:</b><br>
Доскочинський</p>

<p class="tp-center tp-bottom">Львів 2026</p>

</div>

<div style="page-break-after: always;"></div>

**Варіант завдання:** 15 — Тематичний онлайн-журнал

Репозиторій проекту: https://github.com/Maksym-Kutsil/Thematic-Online-Magazine

---

## 1. Завдання

Відповідно до варіанту 15, необхідно спроєктувати та реалізувати інформаційну
систему (веб-додаток), що імітує роботу тематичного онлайн-журналу (спорт,
мода, подорожі, технології, психологія тощо). Користувачі читають статті,
переглядають фотогалереї, беруть участь в інтерактивних опитуваннях і тестах,
коментують і діляться матеріалами в соцмережах.

Основні функції, визначені завданням:

1. **Контент журналу** — рубрики, статті з фото/відео, спеціальні інтерактивні
   випуски ("Журнал місяця").
2. **Інтерактивність** — опитування й голосування, тести з результатами,
   коментування, поширення статей у соцмережах.
3. **Профіль користувача** — збережені матеріали, рекомендації за інтересами,
   власні підбірки матеріалів.
4. **Підписки та монетизація** — безкоштовний доступ з рекламою, преміум-підписка
   без реклами з ексклюзивним контентом, партнерські рекламні інтеграції.
5. **Сповіщення** — вихід нового випуску, ексклюзивні матеріали, акції партнерів.

Загальні вимоги до всіх варіантів (use-case/class-діаграми, GoF-шаблони,
GRASP/SOLID, REST-підхід, зберігання даних у БД, клієнтська та адмін-частини,
Git-репозиторій з власною історією комітів) виконані в повному обсязі — деталі
нижче.

---

## 2. Use Case діаграма системи

![Use Case діаграма](images/use-case-diagram.png)

Джерело діаграми: [`docs/use-case-diagram.puml`](use-case-diagram.puml).

Діаграма побудована навколо чотирьох акторів, пов'язаних відношенням
узагальнення (кожна наступна роль успадковує можливості попередньої — це
напряму відповідає ролям `reader` / `author` / `admin` у системі, де `Guest`
— неавторизований відвідувач):

```
Guest <|-- Reader <|-- Author <|-- Admin
```

- **Guest** (гість) — переглядає рубрики та статті, читає безкоштовний контент,
  реєструється/входить у систему, бачить кнопки поширення в соцмережах.
- **Reader** (зареєстрований читач) — додатково голосує в опитуваннях, проходить
  тести, коментує статті, зберігає матеріали у власні підбірки, оформлює
  підписку (симуляцію оплати), отримує рекомендації та сповіщення, переглядає
  спецвипуски.
- **Author** (автор) — додатково створює та редагує статті, подає їх на
  модерацію (`submit-for-review`).
- **Admin** (адміністратор) — додатково публікує/архівує статті, модерує
  коментарі, керує рубриками, формує щомісячні спецвипуски, переглядає звіти.

Ключові `<<include>>`/`<<extend>>` зв'язки:

- `Коментувати`, `Зберегти статтю`, `Оформити підписку` **включають**
  (`<<include>>`) сценарій автентифікації — ці дії неможливі без входу в
  систему.
- `Читати статтю` **розширюється** (`<<extend>>`) сценаріями голосування,
  проходження тесту, коментування і поширення — вони опціональні й залежать
  від типу статті (є опитування/тест) та бажання читача.

---

## 3. Діаграма класів системи (GoF-патерни позначено кольором)

Повна діаграма — одне широке зображення; нижче вона розділена на 4 частини
зліва направо (із перекриттям, щоб жоден клас не губився на межі) для
читабельності (повний файл: `images/class-diagram.png`).

<img src="images/class-diagram-1.png" alt="Діаграма класів, частина 1">
<img src="images/class-diagram-2.png" alt="Діаграма класів, частина 2">
<img src="images/class-diagram-3.png" alt="Діаграма класів, частина 3">
<img src="images/class-diagram-4.png" alt="Діаграма класів, частина 4">

Джерело діаграми: [`docs/class-diagram.puml`](class-diagram.puml). Кожен клас,
що бере участь у реалізації конкретного GoF-патерна, позначений стереотипом
`<<НазваПатерна>>`, якому відповідає свій колір фону (задано через
`skinparam class { BackgroundColor<<...>> ... }`). Нижче — усі 12 застосованих
патернів: колір, клас(и), і пояснення актуальності та особливостей
застосування саме в предметній області онлайн-журналу.

| Колір | Патерн | Категорія | Де застосовано |
|---|---|---|---|
| 🟡 жовтий `#FFE08A` | **Singleton** | Creational | `AppConfig` |
| 🟢 зелений `#A7E8BD` | **Factory Method** | Creational | `ContentFactory`, `AccessPolicyFactory` |
| 🔵 блакитний `#B9E2FA` | **Builder** | Creational | `SpecialIssueBuilder` + `SpecialIssueDirector` |
| 🟣 фіолетовий `#D7C4F0` | **Composite** | Structural | `ContentNode` → `ArticleNode`/`RubricNode`/`IssueNode`/`CollectionNode` |
| 🟠 кораловий `#F7B7A3` | **Proxy** | Structural | `PremiumContentProxy` |
| 🌸 рожевий `#F6D1E0` | **Decorator** | Structural | `ArticleViewDecorator` → `AdInjectingDecorator`, `SponsorLabelDecorator` |
| 🟤 персиковий `#FAD9A0` | **Adapter** | Structural | `SocialShareAdapter` → `Facebook/X/TelegramShareAdapter` |
| 🔷 синьо-блакитний `#A9D6E5` | **State** | Behavioural | `ArticleLifecycle` + `Draft/Review/Published/ArchivedState` |
| 🟩 світло-зелений `#C9E4A4` | **Strategy** | Behavioural | `AccessPolicy`, `RecommendationStrategy`, `AdSelectionStrategy` |
| 🟪 лавандовий `#E8C1E0` | **Observer** | Behavioural | `NotificationCenter` + `*NotificationObserver` |
| 🔴 червоний `#F4A8A8` | **Chain of Responsibility** | Behavioural | `CommentModerationHandler` → `SpamKeywordHandler`/`ProfanityHandler`/`LinkHandler` |
| 🟢 м'ятний `#BFD8D2` | **Template Method** | Behavioural | `InteractiveResultCalculator` → `PollResultCalculator`/`QuizResultCalculator` |

<div class="keep3">

### 3.1 Singleton — `AppConfig`

**Клас:** `apps/api/src/common/config/app-config.ts` — приватний конструктор
+ статичний `getInstance()`.

</div>

**Актуальність:** конфігурація застосунку (параметри БД, JWT-секрет, порт)
повинна існувати в єдиному екземплярі й читатись з `.env` лише один раз за
час роботи процесу.

**Особливість реалізації:** свідомо реалізовано вручну (без `@nestjs/config`),
щоб продемонструвати класичний GoF-Singleton, а не покладатися на
DI-контейнер Nest, який сам по собі приховав би патерн за "магією" фреймворка.

<div class="keep3">

### 3.2 Factory Method — `ContentFactory`, `AccessPolicyFactory`

**Класи:** `apps/api/src/modules/articles/content/content-factory.ts` (інтерфейс
`ArticleView` + продукти `ArticleContentView`/`PollContentView`/
`QuizContentView`/`GalleryContentView`); `apps/api/src/modules/subscriptions/access-policy/access-policy-factory.ts`.

</div>

**Актуальність:** стаття в журналі може бути звичайним текстом, галереєю,
опитуванням або тестом — потрібен спосіб приховати конкретний тип подання від
викликаючого коду (`ArticlesService`), створивши потрібний об'єкт на основі
даних статті (наявність пов'язаного `Poll`/`Quiz`/`Media`).

**Особливість:** `ContentFactory.createFor()` — статичний метод-фабрика, що
визначає продукт за вмістом, а не за явним прапорцем типу — демонструє
Information Expert (GRASP): фабрика сама "знає", який вид контенту створити.

<div class="keep3">

### 3.3 Builder — `SpecialIssueBuilder` / `SpecialIssueDirector`

**Класи:** `apps/api/src/modules/issues/builder/`.

</div>

**Актуальність:** "Журнал місяця" (спецвипуск) — складний об'єкт, що
збирається покроково з кількох незалежних частин (період, опис, обкладинка,
набір рубрик зі статтями) і має бути валідним лише після завершення збірки.

**Особливість:** `SpecialIssueDirector` інкапсулює типовий сценарій "щомісячний
випуск", а `SpecialIssueBuilder` залишається придатним для інших сценаріїв
збірки спецвипуску без дублювання кроків.

<div class="keep3">

### 3.4 Composite — `ContentNode`

**Класи:** `apps/api/src/common/composite/` — інтерфейс `ContentNode` з
методами `getTitle()`, `countArticles()`, `collectArticles()`, `getChildren()`;
листок `ArticleNode`; композити `RubricNode`, `IssueNode`, `CollectionNode`.

</div>

**Актуальність:** і "Журнал" (Issue → Rubric → Article), і "Підбірка читача"
(Collection → Article) — це дерева довільної вкладеності, над якими потрібні
однакові операції (порахувати статті, зібрати весь список) незалежно від
того, чи вузол — лист чи композит.

**Особливість:** REST-ендпоінт `GET /issues/:slug` будує дерево і рекурсивно
обходить його через єдиний інтерфейс `ContentNode`, не розрізняючи типи
вузлів у коді контролера/сервіса.

<div class="keep3">

### 3.5 Proxy — `PremiumContentProxy`

**Клас:** `apps/api/src/modules/articles/content/premium-content-proxy.ts`.

</div>

**Актуальність:** преміум-контент (ексклюзивні фото/відео) не повинен
потрапляти в тіло відповіді API, якщо в користувача немає активної
преміум-підписки — перевірка доступу має відбуватись **до** звернення до
реального об'єкта подання.

**Особливість:** проксі приймає вже готовий `AccessPolicy` (результат
Strategy/Factory Method) і або делегує виклик `render()` реальному
`ArticleView`, або повертає "урізаний" teaser-об'єкт (без `body`/`media`),
жодного разу не викликаючи метод реального об'єкта, якщо доступ заборонено.

<div class="keep3">

### 3.6 Decorator — `ArticleViewDecorator`

**Класи:** `apps/api/src/modules/articles/content/` — абстрактний
`ArticleViewDecorator`, конкретні `AdInjectingDecorator`,
`SponsorLabelDecorator`.

</div>

**Актуальність:** реклама і мітка спонсора — наскрізна функціональність, що
додається поверх будь-якого вигляду статті (включно з результатом Proxy),
без зміни класів самого контенту. Кількість і порядок декораторів залежить
від наявності активної рекламної кампанії.

**Особливість:** навмисно реалізовано вручну, а не через декоратори
TypeScript (`@Injectable` тощо) — щоб продемонструвати саме структурний
GoF-патерн Decorator, а не синтаксичну особливість мови.

<div class="keep3">

### 3.7 Adapter — `SocialShareAdapter`

**Класи:** `apps/api/src/modules/articles/share/` — цільовий інтерфейс
`SocialShareAdapter.share()`, адаптери `FacebookShareAdapter`,
`XShareAdapter`, `TelegramShareAdapter`, що обгортають несумісні
"SDK-клієнти" цих мереж.

</div>

**Актуальність:** кожна соцмережа має свій спосіб формування посилання
"поширити" — додаток повинен звертатись до всіх трьох однаково, через
`GET /articles/:slug/share`.

**Особливість:** реєстр адаптерів (`getSocialShareAdapters()`) дозволяє
додати нову соцмережу, не змінюючи код сервіса статей.

<div class="keep3">

### 3.8 State — `ArticleLifecycle`

**Класи:** `apps/api/src/modules/articles/lifecycle/` — контекст
`ArticleLifecycle`, стани `DraftState` → `ReviewState` → `PublishedState` →
`ArchivedState`.

</div>

**Актуальність:** стаття проходить чіткий життєвий цикл
(чернетка → на модерації → опублікована → в архіві), і набір дозволених дій
залежить від поточного стану (наприклад, не можна опублікувати статтю з
архіву, минаючи чернетку).

**Особливість:** недопустимий перехід кидає власний
`InvalidArticleTransitionError`, який контролер перетворює на `400 Bad
Request`, а не дає впасти серверу з `500`.

<div class="keep3">

### 3.9 Strategy — `AccessPolicy`, `RecommendationStrategy`, `AdSelectionStrategy`

**Класи:** `apps/api/src/modules/subscriptions/access-policy/` (`Free/PremiumAccessPolicy`),
`apps/api/src/modules/recommendations/strategy/` (`SameCategory/MostPopularRecommendationStrategy`
+ контекст `RecommendationEngine`), `apps/api/src/modules/ads/strategy/`
(`Random/PlacementMatchAdSelectionStrategy` + контекст `AdSelector`).

</div>

**Актуальність:** три незалежні місця, де потрібно підміняти алгоритм без
зміни клієнтського коду: (1) правило доступу до контенту залежно від плану
підписки; (2) алгоритм підбору "читайте також"; (3) підбір рекламного
банера для показу.

**Особливість:** `RecommendationEngine.getRecommendations()` у
`ArticlesService` **на льоту перемикає стратегію** (`engine.setStrategy(...)`)
з "за тією ж рубрикою" на "найпопулярніші", якщо в поточній рубриці бракує
інших статей — класична демонстрація Strategy в реальному, а не лише
тестовому сценарії.

<div class="keep3">

### 3.10 Observer — `NotificationCenter`

**Класи:** `apps/api/src/modules/notifications/observer/` — суб'єкт
`NotificationCenter`, спостерігачі `EmailNotificationObserver`,
`InAppNotificationObserver`, `PushNotificationObserver`.

</div>

**Актуальність:** одна подія (наприклад, активація підписки) повинна
одночасно піти кількома незалежними каналами сповіщень, що можуть додаватись
чи вимикатись без зміни коду, який публікує подію.

**Особливість:** `NotificationCenter` і три спостерігачі живуть в одному
`NotificationsService` (Singleton-за-DI — NestJS тримає рівно один екземпляр
на застосунок), яким діляться `SubscriptionsService`, `ArticlesService`,
`IssuesService` і `AdsService`, тож усі чотири типи подій зі специфікації
варіанту потрапляють в один і той самий feed: `subscription-activated`
(`POST /subscriptions/checkout`), `exclusive-content` (публікація
преміум-статті вперше — `PATCH /articles/:id/status`), `issue-published`
(створення спецвипуску з `publishNow: true` — `POST /issues/monthly`) і
`partner-promotion` (створення рекламної кампанії — `POST /ads/campaigns`).
Feed in-app-каналу доступний адміністратору через
`GET /subscriptions/notifications` і відображений на сторінці
`/admin/notifications`.

<div class="keep3">

### 3.11 Chain of Responsibility — `CommentModerationHandler`

**Класи:** `apps/api/src/modules/comments/moderation/` — `SpamKeywordHandler`
→ `ProfanityHandler` → `LinkHandler`, з неявним фінальним "авто-схваленням".

</div>

**Актуальність:** новий коментар повинен пройти послідовність незалежних
перевірок (спам-слова, лайка, посилання), кожна з яких може або остаточно
визначити статус коментаря, або передати його далі по ланцюгу.

**Особливість:** ланцюг будується один раз (`buildModerationChain()`) і
застосовується при кожному `POST /comments`; результат (`pending`/`spam`/…)
видно і в стрічці коментарів, і в адмін-черзі модерації
(`GET /comments/moderation`).

<div class="keep3">

### 3.12 Template Method — `InteractiveResultCalculator`

**Класи:** `apps/api/src/modules/interactive/template-method/` —
абстрактний `calculate()` зі структурою `validate → tally → determineResult`;
`PollResultCalculator` (підрахунок голосів) і `QuizResultCalculator`
(підрахунок балів → визначення рівня) перевизначають лише змінні кроки.

</div>

**Актуальність:** підрахунок результатів опитування і тесту концептуально
однаковий (зібрати відповіді → підсумувати → сформувати результат), але
відрізняється деталями кожного кроку — ідеальний випадок для Template
Method, а не дублювання логіки в двох сервісах.

### 3.13 Ключовий сценарій "патерни разом"

`ArticlesService.read()` (`apps/api/src/modules/articles/articles.service.ts`)
демонструє, як чотири патерни з різних категорій співпрацюють в одному
виклику:

```
Factory Method (ContentFactory створює ArticleView за даними статті)
  → Strategy (AccessPolicyFactory визначає політику доступу читача)
    → Proxy (PremiumContentProxy приховує тіло, якщо доступу немає)
      → Decorator (AdInjectingDecorator + SponsorLabelDecorator додають рекламу)
```

Саме цей ланцюжок викликається при кожному `GET /articles/:slug` і є
основним доказом вимоги 3 технічного завдання — "ретельно продумати, як
різні шаблони будуть працювати разом в одному проєкті".

---

## 4. Додаткові структури проектування

### 4.1 ER-діаграма бази даних

![ER-діаграма бази даних](images/er-diagram.png)

Джерело: [`docs/er-diagram.puml`](er-diagram.puml). Схема містить 20
сутностей: `User`, `Category`, `Issue`, `Article`, `Media`, `Comment`,
`Poll`/`PollOption`/`PollVote`, `Quiz`/`QuizQuestion`/`QuizAnswerOption`/
`QuizResultTier`/`QuizAttempt`, `Collection`/`CollectionItem`,
`Subscription`/`Payment`, `Partner`/`AdCampaign`/`AdImpression`. Усі зв'язки —
зовнішні ключі з явною семантикою (`ON DELETE CASCADE`/`SET NULL`/`RESTRICT`
залежно від бізнес-правила, наприклад категорію з прив'язаними статтями
видалити не можна — `RESTRICT`).

### 4.2 Шарова архітектура та GRASP/SOLID

Бекенд побудований за класичною трирівневою схемою
**Controller → Service → Repository**, де:

- **Controller** відповідає лише за HTTP (валідація вхідних DTO через
  `class-validator`, маршрутизація, коди відповідей) — роль *Controller*
  (GRASP).
- **Service** містить бізнес-логіку й володіє своїми репозиторіями —
  *Information Expert* (GRASP): кожен сервіс знає, як виконати операцію над
  "своїми" сутностями.
- **Repository** (TypeORM) — доступ до даних, прихований за інтерфейсом
  `Repository<T>`.

SOLID прослідковується зокрема в:

- **Single Responsibility** — кожен модуль (`articles`, `comments`,
  `subscriptions`, …) відповідає за одну предметну область; патерн-класи
  (`*Strategy`, `*Handler`, `*State`) мають рівно одну причину для зміни.
- **Open/Closed** — додавання нової стратегії підбору реклами чи нового
  каналу сповіщень не вимагає зміни `AdSelector`/`NotificationCenter`.
- **Liskov Substitution** — будь-яка реалізація `ArticleView`,
  `AccessPolicy`, `RecommendationStrategy` взаємозамінна для свого клієнта.
- **Interface Segregation** — вузькі інтерфейси на кшталт `ContentNode`,
  `NotificationObserver`, `SocialShareAdapter`.
- **Dependency Inversion** — `ArticlesService` залежить від абстракцій
  (`ArticleView`, `AccessPolicy`), а не від конкретних класів контенту.

### 4.3 Автентифікація та ролі

JWT-автентифікація реалізована вручну на `@nestjs/jwt` (без `@nestjs/passport`):
`JwtAuthGuard` (обов'язкова автентифікація), `OptionalJwtAuthGuard` (не кидає
помилку за відсутності токена — потрібен для публічного читання статей, де
доступ все одно залежить від ролі), `RolesGuard` + декоратор `@Auth(...roles)`.
Ролі (`reader` → `author` → `admin`) формують ієрархію прав, що прямо
відповідає акторам use-case діаграми.

---

## 5. Технологічний стек

| Шар | Технології |
|---|---|
| **Бекенд** | NestJS 12 (ESM, TypeScript 6), TypeORM 0.3 (сутності-класи, міграції), PostgreSQL 16, `@nestjs/jwt`, `class-validator`/`class-transformer`, Swagger (`@nestjs/swagger`) |
| **Фронтенд** | Next.js 16 (App Router, клієнтські компоненти), TypeScript, fetch-based REST-клієнт, React Context для автентифікації |
| **База даних** | PostgreSQL у Docker (`docker-compose.yml`), контейнер піднятий на нестандартному хост-порту 5433, щоб не конфліктувати з локальним Postgres |
| **Тестування** | Vitest (41 юніт-тест на всі 12 патернів, `apps/api`) |
| **Лінтери** | `oxlint` (бекенд, type-aware), ESLint + `eslint-config-next` (фронтенд) |
| **Інфраструктура** | npm workspaces (монорепо `apps/api` + `apps/web`), Docker Compose, Git/GitHub |

Детальний опис запуску — у кореневому [`README.md`](../README.md).

---

## 6. Опис коду проекту

### 6.1 Бекенд — модулі (`apps/api/src/modules/`)

| Модуль | Відповідальність |
|---|---|
| `auth` | Реєстрація/логін, видача JWT, guard-и, декоратори `@Auth`/`@CurrentUser` |
| `users` | Сутність `User`, пошук за email/id для `auth` |
| `categories` | CRUD рубрик |
| `articles` | CRUD статей, життєвий цикл (State), читання статті (Factory Method+Strategy+Proxy+Decorator), рекомендації (Strategy), поширення (Adapter) |
| `issues` | CRUD спецвипусків, побудова Composite-дерева для перегляду, Builder для щомісячного випуску |
| `comments` | Коментарі, ланцюжок модерації (Chain of Responsibility), черга модерації для адмінки |
| `interactive` | Опитування і тести: голосування, підрахунок результатів (Template Method) |
| `collections` | Особисті підбірки читача (Composite-листя — статті) |
| `subscriptions` | Симуляція оплати, активна підписка, публікація подій (Observer) |
| `ads` | CRUD партнерів і рекламних кампаній (адмінка), підбір банера (Strategy), трекінг показів/кліків, публікує `partner-promotion` (Observer) |
| `partners` | Сутність `Partner`, що фінансує рекламні кампанії (CRUD — у модулі `ads`) |
| `recommendations` | `RecommendationStrategy`/`RecommendationEngine` (підключено до `articles`) |
| `notifications` | Спільний `NotificationsService` (`NotificationCenter`/`*Observer`), підключений до `subscriptions`, `articles`, `issues` і `ads` |
| `admin` | Агреговані звіти (`GET /admin/reports`) для адмін-панелі |

Наскрізні (`apps/api/src/common/`): `AppConfig` (Singleton), базова сутність
`BaseEntity` (`id`, `createdAt`, `updatedAt`), `ContentNode` (Composite).

### 6.2 Фронтенд (`apps/web/src/`)

- `lib/api.ts` — єдиний типізований REST-клієнт (усі виклики бекенду, DTO-типи).
- `lib/auth-context.tsx` — React Context автентифікації (`useAuth()`), токен і
  користувач у `localStorage`.
- `components/` — перевикористовувані UI-блоки: `ArticleCard`, `AdBanner`,
  `PollWidget`, `QuizWidget`, `CommentSection`, `ShareButtons`, `Header`.
- `app/` — публічні сторінки: головна (фільтр за рубриками), сторінка статті
  (пейвол, опитування/тест, реклама, поширення, рекомендації, коментарі),
  випуски, логін/реєстрація, профіль, підписка/оплата.
- `app/admin/` — адмін-панель (доступна лише ролі `admin`): статті
  (life-cycle переходи), рубрики, спецвипуски (конструктор секцій за
  рубриками), черга модерації коментарів, партнери, рекламні кампанії,
  стрічка сповіщень, звіти.

### 6.3 REST API (вибірково; повний список — Swagger `/api/docs`)

`GET/POST /articles`, `GET /articles/:slug` (ключовий сценарій),
`GET /articles/:slug/{share,recommendations}`, `PATCH /articles/:id/status`,
`GET/POST /issues`, `POST /issues/monthly`, `GET/POST /comments`,
`GET /comments/moderation`, `GET/POST /polls/:id/{vote,results}`,
`GET/POST /quizzes/:id/attempts`, `POST /subscriptions/checkout`,
`GET /subscriptions/notifications`, `GET/POST/PATCH/DELETE /partners`,
`GET/POST/PATCH/DELETE /ads/campaigns`, `POST /ads/impressions`,
`GET /admin/reports`.

---

## 7. Результати роботи системи

Нижче — скріншоти реально запущеного застосунку (Postgres у Docker, `npm run
seed`, `npm run dev:api` + `npm run dev:web`), зняті автоматизовано headless
браузером проти живого REST API — усі дані на екранах (кількість переглядів,
голоси в опитуванні, коментарі, сповіщення) згенеровані реальними HTTP-
запитами, а не намальовані вручну.

### 7.1 Публічна частина (неавторизований відвідувач)

<div class="shot">
<p><b>Головна сторінка</b> — список статей з фільтром за рубриками:</p>
<img src="images/screenshots/01-home.png" alt="Головна сторінка">
</div>

<div class="shot">
<p><b>Безкоштовна стаття з опитуванням</b> (Factory Method визначив <code>kind: poll</code>):</p>
<img src="images/screenshots/02-article-free-poll.png" alt="Безкоштовна стаття з опитуванням">
</div>

<div class="shot">
<p><b>Преміум-стаття — пейвол</b> для неавторизованого читача (Proxy приховує тіло
статті, <code>AccessPolicy</code> через Strategy забороняє доступ):</p>
<img src="images/screenshots/03-article-paywall.png" alt="Пейвол преміум-статті">
</div>

<div class="shot">
<p><b>Реєстрація</b> / <b>Вхід</b>:</p>
<div class="shot-row">
<img src="images/screenshots/04-register.png" alt="Сторінка реєстрації">
<img src="images/screenshots/05-login.png" alt="Сторінка входу">
</div>
</div>

<div class="shot">
<p><b>Спецвипуски</b> — список і дерево рубрика → статті (Composite):</p>
<div class="shot-row">
<img src="images/screenshots/06-issues.png" alt="Список спецвипусків">
<img src="images/screenshots/07-issue-detail.png" alt="Деталі спецвипуску">
</div>
</div>

### 7.2 Читач (авторизований)

<div class="shot">
<p><b>Та сама стаття</b> після голосування в опитуванні, збереження в підбірку і
залишення коментаря — видно оновлені результати опитування, рекомендацію
"You might also like" (Strategy) і стрічку коментарів:</p>
<img src="images/screenshots/08-article-poll-voted-commented.png" alt="Стаття після голосування, збереження і коментаря">
</div>

<div class="shot">
<p><b>Реєстрація нового читача + оформлення преміум-підписки</b> (симуляція оплати,
подія Observer публікується одразу після успішного чекауту):</p>
<div class="shot-row">
<img src="images/screenshots/09-subscribe-before.png" alt="Сторінка підписки перед оформленням">
<img src="images/screenshots/10-subscribe-toast.png" alt="Toast після симуляції оплати">
</div>
</div>

<div class="shot">
<p><b>Преміум-стаття розблокована</b> для читача з активною підпискою (Proxy
пропускає виклик до реального <code>ArticleView</code>, Decorator додає рекламу й мітку
спонсора):</p>
<img src="images/screenshots/11-article-unlocked.png" alt="Розблокована преміум-стаття">
</div>

<div class="shot">
<p><b>Профіль читача</b> — статус підписки, збережені підбірки:</p>
<img src="images/screenshots/12-profile.png" alt="Профіль користувача">
</div>

### 7.3 Адміністратор

<div class="shot">
<p><b>Звіти</b> — агреговані показники по користувачах/статтях/коментарях/
підписках/рекламі (<code>GET /admin/reports</code>):</p>
<img src="images/screenshots/13-admin-reports.png" alt="Адмін: звіти">
</div>

<div class="shot">
<p><b>Управління статтями</b> — таблиця з усіма статтями незалежно від статусу та
кнопками переходів життєвого циклу (State):</p>
<img src="images/screenshots/14-admin-articles.png" alt="Адмін: статті">
</div>

<div class="shot">
<p><b>Конструктор щомісячного випуску</b> (Builder) — вибір статей по рубриках:</p>
<img src="images/screenshots/15-admin-issue-new.png" alt="Адмін: новий спецвипуск">
</div>

<div class="shot">
<p><b>Черга модерації коментарів</b> (результат роботи Chain of Responsibility):</p>
<img src="images/screenshots/16-admin-comments.png" alt="Адмін: модерація коментарів">
</div>

<div class="shot">
<p><b>Стрічка сповіщень</b> (Observer) — подія <code>subscription-activated</code>, щойно
опублікована під час оформлення підписки читачем вище:</p>
<img src="images/screenshots/17-admin-notifications.png" alt="Адмін: сповіщення">
</div>

### 7.4 Swagger-документація REST API

<img src="images/screenshots/18-swagger.png" alt="Swagger UI">

---

*(Структуру таблиць у БД зручно переглянути через `psql`/pgAdmin,
під'єднавшись до контейнера `thematic-online-magazine-postgres-1`
(`docker exec -it thematic-online-magazine-postgres-1 psql -U magazine_user -d thematic_magazine`)
— повна ER-діаграма вже наведена в розділі 4.1.)*

---

## 8. Посилання на проект

- **GitHub:** https://github.com/Maksym-Kutsil/Thematic-Online-Magazine
- **Інструкція із розгортання:** [`README.md`](../README.md) у корені
  репозиторію — встановлення залежностей, `.env`, Docker Compose, міграції,
  seed, запуск API та фронтенду, тестові облікові записи.
- **Карта патернів:** [`docs/patterns.md`](patterns.md)
- **Use Case діаграма:** [`docs/use-case-diagram.puml`](use-case-diagram.puml)
- **Діаграма класів:** [`docs/class-diagram.puml`](class-diagram.puml)
- **ER-діаграма:** [`docs/er-diagram.puml`](er-diagram.puml)

Історія комітів репозиторію відображає послідовну розробку проекту: від
scaffold'у монорепо, через сутності/міграції/автентифікацію, реалізацію
кожного GoF-патерна, REST-модулі з юніт-тестами, до клієнтського
застосунку й адмін-панелі.

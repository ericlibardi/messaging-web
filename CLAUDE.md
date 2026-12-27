# WebChat — AI development guide

A chat web client built with Angular 22 (standalone + **zoneless**), Tailwind CSS v4 and Angular
Material 22. The UI is currently driven by mock data; a **REST + WebSocket** backend is planned.

This file is loaded automatically into every session. Keep it accurate — if you change a convention
here, change the code to match, or the next session will follow stale guidance.

---

## Commands

| Task        | Command                                            |
| ----------- | -------------------------------------------------- |
| Dev server  | `npm start` (→ http://localhost:4200)              |
| Build       | `npm run build` (production by default)            |
| Dev build   | `npx ng build --configuration development`         |
| Watch build | `npm run watch`                                    |
| Unit tests  | `npm test` (Vitest via `@angular/build:unit-test`) |
| Lint        | `npm run lint` / `npm run lint:fix`                |
| Format      | `npm run format` (Prettier, whole repo)            |

**Before calling any change done, run `npm run lint` and `npm run build`.** `strictTemplates` plus the
lint rules catch most mistakes without needing the browser.

Formatting is Prettier (`.prettierrc`: 100 cols, single quotes, `parser: angular` for `.html`). Run
`npx prettier --write <files>` on anything you touch.

---

## Stack

- **Angular 22.0.8** — standalone components, zoneless change detection, signals.
- **Tailwind CSS v4** — PostCSS-only (`.postcssrc.json`), **no `tailwind.config.js`**. The theme is
  declared in the `@theme` block of [`src/styles.css`](src/styles.css).
- **Angular Material 22** — themed from the Tailwind tokens in
  [`src/material-theme.scss`](src/material-theme.scss).
- **Transloco 8** (`@jsverse/transloco`) — runtime JSON loading from `public/i18n/{lang}.json`.
- **Font Awesome 7 Free** — icon classes (`fa-solid fa-comment`), imported unlayered in `styles.css`.
- **Vitest 4** — test runner.
- **ESLint 10** + `angular-eslint` 22 — flat config in [`eslint.config.mjs`](eslint.config.mjs),
  type-aware.

TypeScript is **strict** (`"strict": true`, `strictTemplates`, `typeCheckHostBindings`,
`noPropertyAccessFromIndexSignature`). Do not weaken these to make code compile.

---

## Folder structure

```
src/app/
  core/            App-wide singletons, imported by many features.
    transloco/       Transloco HTTP loader.
                     (future: http interceptors, websocket client, auth)
  layout/          App chrome that is not a feature: shell, sidebar.
  features/
    <feature>/
      <feature>.ts|.html|.scss    Feature container, rendered by the route.
      <feature>.routes.ts         Lazy child routes for the feature.
      components/                 Presentational components, one folder each.
      guards/                     Route guards (`CanActivateFn`). Validation and redirects
                                  live here, never inside a component.
      models/                     Interfaces and union types.
      pipes/                      Display formatting. Promote to a shared folder
                                  on the second consuming feature.
      services/                   Backend access only (HTTP / socket). No caching.
      store/                      Signal stores — the feature's state. See docs/stores.md.
      mocks/                      Fixtures used until the backend exists.
  shared/          Used by two or more features. No feature identity, no state.
    models/          Types more than one feature speaks, e.g. PresenceStatus.
    ui/              Presentational components, one folder each. i18n-free:
                     translated text arrives through an input.
  app.config.ts    Root providers.
  app.routes.ts    Top-level routes.
src/environments/  environment.ts (prod) / environment.development.ts.
src/styles.css     Tailwind entry + the single source of truth for the palette.
src/material-theme.scss  Material ← Tailwind token bridge.
public/i18n/       en.json, es.json.
```

**Rules of placement**

- A component used by exactly one feature lives in that feature's `components/`. Promote to a shared
  location only on the second real consumer, not in anticipation of one.
- `core/` is for singletons with no feature identity. Never import from `features/` inside `core/`.
- Features must not import from each other. If two features need the same thing, it belongs in
  `core/` or `shared/`.
- `shared/ui/` components take **already-translated** strings as inputs and never import Transloco.
  A shared component that owned an i18n key would own a namespace belonging to a feature. See
  [`search-input`](src/app/shared/ui/search-input/search-input.ts) and
  [`presence-dot`](src/app/shared/ui/presence-dot/presence-dot.ts).

---

## Routing

Every route is lazy — `loadComponent` for leaves, `loadChildren` for feature route files. Keep it
that way; see [`app.routes.ts`](src/app/app.routes.ts) and
[`chats.routes.ts`](src/app/features/chats/chats.routes.ts).

`withComponentInputBinding()` is enabled, so route params, query params and route `data` bind
straight to component inputs. A route segment `:chatId` arrives as an input of the same name:

```ts
readonly chatId = input.required<string>();
```

Do **not** inject `ActivatedRoute` and `.subscribe()` to read params.

**Validation and redirects belong in a guard, not a component.** A component should be able to trust
its inputs; it should never navigate away as a side effect of rendering. See
[`chat-exists-guard.ts`](src/app/features/chats/guards/chat-exists-guard.ts), which keeps
`Conversation` free of both `Router` and `ActivatedRoute`. Return a `UrlTree` from the guard
(`router.createUrlTree([...])`) rather than calling `router.navigate()`.

---

## Component conventions

Naming follows the Angular 20+ style the project already uses: **no suffixes**. The class for
`chat-list/` is `ChatList` in `chat-list.ts`, not `ChatListComponent`.

**Selector prefix is `web-chats-`** for every component (it is the prefix declared in
`angular.json`). Four existing selectors drift from this (`app-root`, `app-chats`,
`app-empty-state`, `web-chat-shell`) and show up as lint **warnings** — fix them
when you touch those files, and never add new drift. Once they are all renamed, promote
`@angular-eslint/component-selector` to `error` in `eslint.config.mjs`.

Files per component: `name.ts`, `name.html`, `name.scss` (`styleUrl`/`templateUrl`, relative paths).
Inline the template only for genuinely tiny components.

### Hard rules

These come from Angular's official AI guidance, narrowed to what applies here. **Most are enforced
by ESLint** — [`eslint.config.mjs`](eslint.config.mjs) maps each rule to the convention it guards, so
`npm run lint` is the fast check that you followed them.

- **Never** write `standalone: true` — it is the default in v20+.
- **Never** set `changeDetection: ChangeDetectionStrategy.OnPush` — it is the default in v22+.
- Use `input()` / `output()` / `model()`. Never `@Input()`, `@Output()`, `@ViewChild` decorators —
  use the `viewChild()` / `contentChild()` signal queries instead.
- Put host bindings in the `host` object of `@Component`. Never `@HostBinding` / `@HostListener`.
  See [`chats.ts`](src/app/features/chats/chats.ts) for the pattern.
- Use `inject()`, never constructor parameter injection.
- Use `computed()` for derived state, `linkedSignal()` for state that derives from a source but must
  stay locally writable.
- Native control flow only: `@if`, `@for` (with `track`), `@switch`, `@let`. Never `*ngIf`,
  `*ngFor`, `*ngSwitch`.
- Never import `CommonModule` — import only the specific directives/pipes you use.
- Never `ngClass` / `ngStyle` — use `[class.x]`, `[class]`, `[style.x]` bindings.
- Use `NgOptimizedImage` (`ngSrc`) for static images. It does not work for inline base64.
- New singleton services use the **`@Service()`** decorator (v22+), not
  `@Injectable({ providedIn: 'root' })`.
- Forms: prefer **Signal Forms** (`@angular/forms/signals`, stable in v22). If not Signal Forms, use
  reactive forms. Never template-driven forms.
- Never `any`. Use `unknown` and narrow. Prefer inference when the type is obvious.
- Keep components small and single-purpose. Keep templates free of logic — push it into `computed()`.

### Zoneless implications

`provideZonelessChangeDetection()` is active and zone.js is **not** installed. Consequences:

- Anything that drives the template must be a **signal**. A plain class field mutated inside a
  `setTimeout`, a promise callback, or a socket handler will **not** re-render.
- Do not call `markForCheck()` / `detectChanges()` to "fix" a stale view — convert the state to a
  signal instead.
- In tests, `await fixture.whenStable()` after triggering state changes.

---

## State: the store architecture

**The store layer is mandatory for anything that comes from the backend.** Its purpose is to hold
data locally so a user navigating between chats does not re-trigger HTTP calls.

The short version:

- One store per feature, at `features/<feature>/store/<feature>-store.ts` (e.g. `ChatsStore`).
- **Signals only.** No `BehaviorSubject`, no `Subject`, no observable state. RxJS exists in the app
  only because `HttpClient` returns observables — convert at the boundary with `firstValueFrom()`.
- The store **owns the cache**. Components never call `HttpClient` or an API service directly.
- Expose read-only signals (`asReadonly()` / `computed()`) and methods. Never expose a
  `WritableSignal`.
- Loading is guarded by a status flag so a second `load()` is a no-op. `load({ force: true })` is the
  explicit refetch.
- WebSocket events write into the same signals the HTTP load populated — one source of truth per
  entity.

**Full patterns, with copy-pasteable code for the REST + WebSocket setup, live in
[`docs/stores.md`](docs/stores.md). Read it before writing or changing a store.**

Local UI state that never leaves the component (a toggle, an input draft, hover state) stays a plain
`signal()` in the component. Do not put it in a store.

---

## Styling

**Tailwind utilities in templates are the default.** Component `.scss` files are for things
utilities cannot express — Material token overrides, `:host` display rules, keyframes.

- The palette lives in the `@theme` block of [`src/styles.css`](src/styles.css) and is **the single
  source of truth**. Use semantic tokens (`bg-primary`, `text-text-secondary`, `border-border`,
  `bg-sidebar`, `text-online`), not raw hues like `bg-indigo-500`.
- Adding a color means adding a token in `@theme`, not a one-off hex in a component.
- Changing `--color-primary` or `--color-error` requires regenerating the Material tonal palettes —
  the exact `ng generate @angular/material:theme-color` command is in the header comment of
  [`material-theme.scss`](src/material-theme.scss).
- Override Material components with the official `mat.*-overrides()` mixins scoped to `:host`, as in
  [`chat-search.scss`](src/app/features/chats/components/chat-search/chat-search.scss). Never reach
  into Material's internal DOM classes (`.mat-mdc-*`).
- Global base styles go inside `@layer base` in `styles.css` so Tailwind utilities can still win.
  Unlayered global rules outrank utilities and silently break them.
- The app is **light-only** (`color-scheme: light`). Do not add `dark:` variants without changing
  `theme-type` in `material-theme.scss` too.
- The per-component style budget is 4 kB (warn) / 8 kB (error). Large `.scss` means the work belonged
  in utilities.

---

## i18n

All user-facing text goes through Transloco. Never hardcode a string in a template.

Use the structural directive with a `prefix` so keys stay short:

```html
<aside *transloco="let t; prefix: 'sidebar'">
  <span>{{ t('chats') }}</span>
  <img [alt]="t('logoAlt')" />
</aside>
```

Keys are nested by feature in `public/i18n/en.json` and `public/i18n/es.json`. **Every key must be
added to both files in the same commit** — there is no fallback-language check in the build.

### Dates and times

Models store **ISO 8601 instants only** — never a pre-formatted label. Timezone and locale belong to
the viewer, not the server, and a stored `"Yesterday"` is wrong by morning.

Render with [`ChatTimestampPipe`](src/app/features/chats/pipes/chat-timestamp-pipe.ts), which tiers
the output the way chat clients do: time today → "Yesterday" → weekday name within the last week →
numeric date. It formats through `Intl`, keyed on Transloco's active language, so 12h/24h time and
date-component order follow the locale automatically. **Do not** register Angular locale data or
reach for `DatePipe` with a hardcoded format — that reintroduces the en/es divergence the pipe exists
to avoid.

---

## Testing

Vitest with `vitest/globals`. Specs live next to the file as `*.spec.ts`.

- Test behaviour through the public API: rendered output, store signals, emitted outputs. Do not
  assert on private fields.
- For stores, prefer plain instantiation with a stubbed API service over `TestBed` where possible —
  a signal store is just a class.
- Remember zoneless: `await fixture.whenStable()` before asserting on the DOM.

---

## Accessibility

Non-negotiable for any UI you add:

- Must pass AXE checks and WCAG AA (contrast, focus management, ARIA).
- Interactive elements must be real `<button type="button">` / `<a>`, not `<div (click)>`. Several
  existing elements in the sidebar and chat list are `cursor-pointer` divs — convert them when you
  touch them. The moment one gets a `(click)`, lint will reject it.
- Images need meaningful `alt` (translated), decorative ones `alt=""`. Font Awesome `<i>` glyphs are
  decorative — mark them `aria-hidden="true"`.
- The focus ring is defined globally in `styles.css`; do not remove outlines.

The `templateAccessibility` rule set is enabled as **errors** in `eslint.config.mjs`, so most of this
is checked automatically.

---

## Known gaps / in-progress

Treat these as the current backlog, not as patterns to copy:

- **No backend.** [`ChatsApi`](src/app/features/chats/services/chats-api.ts) and
  [`ContactsApi`](src/app/features/contacts/services/contacts-api.ts) return mock data from resolved
  promises. Their signatures are already async, so swapping in `HttpClient` touches those two files —
  nothing in the stores or the components changes. `ContactsApi` additionally keeps an in-memory
  `rows` array so `add` and `rename` survive until the next `list()`; that stand-in goes away with
  the mock bodies.
- **No conversation thread.** [`conversation.html`](src/app/features/chats/components/conversation/conversation.html)
  renders only the header. No message list, bubbles, or composer exist yet — this is the biggest
  missing feature. `Message` model, `chat.*` i18n keys and the `--color-message-sent` /
  `--color-message-received` tokens are all already in place for it.
- Because the mock API resolves instantly, the loading and error branches in `chat-list.html` are
  effectively unreachable today. They are written and translated, but untested against real latency.
- **Adding a contact is immediate** — the other person never consents. The agreed next iteration is
  a request/accept flow: `ContactsApi.add` creates a pending `ContactRequest`, the contact renders as
  "Pending" until accepted, and incoming requests arrive over the WebSocket. Needs a `requestStatus`
  field on `Contact`, a pending section in the list, an incoming-requests view at
  `/contacts/requests`, and new `contacts.*` keys in both i18n files.
- **No way to block a contact.** Removing one is done — the row's overflow menu offers Edit and
  Delete, and `ContactsStore.removeContact()` is optimistic with a rollback. Blocking is still open,
  and is deliberately not the same thing: a blocked account must not be able to reach the user
  again, so it needs server-side state rather than a row deletion.
- **No way to start a chat from a contact.** The obvious next action on a contact row, but it needs a
  deliberate design: features must not import from each other, so the link from `contacts` to a chat
  belongs in `shared/` or `core/`, not in a direct import.
- **Presence is static.** `PresenceStatus` renders in the chat list and the conversation header, but
  nothing updates it — the values come straight from `MOCK_CHATS`. It moves when the WebSocket lands.
  Contacts deliberately does **not** show presence: an address book is not a presence view, so
  `Contact` carries no `status` field. Adding one back means adding it to the model, the API and the
  store together.
- Selector prefix drift — 4 lint warnings (see Component conventions).
- `prefer-ngsrc` is a **warning**, not an error: the mock avatars are remote (`i.pravatar.cc`) and
  need an `NgOptimizedImage` loader configured before they can move to `ngSrc`. The local
  `empty-state.jpg` and `logo.png` can migrate now. Promote the rule to `error` once all four do.
- Clickable `<div>`s instead of buttons (see Accessibility).
- No CI: nothing runs `lint` / `build` / `test` automatically yet.

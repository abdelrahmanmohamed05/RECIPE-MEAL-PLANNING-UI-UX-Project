# Recipe & Meal Planning

An Angular app where users post recipes, follow other cooks, like, comment and review recipes,
plan their week (breakfast, lunch, dinner, snack) and generate a shopping list from the plan.
Built for the HCI project (Recipe and Meal Planning topic) by a team of 6, following the 2-day plan:
Angular with NgModules, Angular Material, JSON Server, Figma, GitHub.

## Run the project

You need **Node.js** (LTS). Then, inside this folder:

```bash
npm install          # install dependencies (first time only)
npm run server       # terminal 1: JSON Server on http://localhost:3000
npm start            # terminal 2: Angular on http://localhost:4200 (opens the browser)
```

`npm start` runs `ng serve --open`. If Angular CLI is installed globally (`npm install -g @angular/cli`)
you can also run `ng serve --open` directly.

**Demo accounts** (demo backend only, never use a real password or real personal data):

| Email | Password | Notes |
|---|---|---|
| `demo@example.com` | `demo123` | follows chef_sara, has a meal plan and a favorite |
| `sara@example.com` | `sara123` | chef_sara, 3 recipes |
| `omar@example.com` | `omar123` | omar_cooks, 3 recipes |

API base URL (one place for the whole team): `src/environments/environment.ts` → `http://localhost:3000`.

> **Do not add `--watch` to the server command.** With `--watch`, JSON Server restarts itself when
> two saves happen close together, and the other requests fail. Saves still go to `db.json` without it.
> If you edit `db.json` by hand, stop the server (Ctrl+C) and run `npm run server` again.

## Features

| Feature | Route | Owner |
|---|---|---|
| Login / Register (reactive forms + validation) | `/login`, `/register` | Member 1 |
| User profile: posted recipes, followers, following, Follow/Unfollow | `/profile/:id` | Member 1 |
| Home feed with recipe cards (author, rating, likes) | `/home` | Member 2 |
| Likes and comments | `/recipes/:id` | Member 2 |
| Recipe details: ingredients, steps, **nutrition facts** | `/recipes/:id` | Member 3 |
| Search (title or ingredient) + filters (category, cuisine, cooking time, people I follow) + sort | `/home` | Member 3 |
| Post / Edit / Delete recipe, photo upload or URL, dynamic ingredients list (FormArray) | `/recipes/new`, `/recipes/:id/edit` | Member 4 |
| Favorites (recipe saving) | `/favorites` | Member 5 |
| Weekly meal planner (breakfast, lunch, dinner, snack) | `/meal-planner` | Member 5 |
| Ratings & reviews (1-5 stars, one review per user, average rating) | `/recipes/:id` | Member 5 |
| Shopping list generated from the meal plan, grouped by category (+ manual items) | `/shopping-list` | Member 6 |
| Shared pipes/directive, navbar, routing, integration, testing | shared files | Member 6 |

Rules in the app:
- Favorites, Meal Planner, Shopping List and Post/Edit need a logged-in user (`authGuard`). If you are
  logged out, these pages send you to `/login` and bring you back after login.
- Only the owner of a recipe can edit or delete it. Owners can't review their own recipe.
- You can like, comment and review only when logged in. You can delete only your own comments/reviews.
- Profiles are public; Follow/Unfollow needs login.

## University requirements → where they are

| Requirement (HCI Projects document) | Where |
|---|---|
| Figma/Axure prototype | **Member 1, outside the code** (see "Design" below) |
| Reactive forms with validation | every form: login, register, recipe form (nested group + FormArray), review, comment, planner, shopping list |
| HTTP GET / POST / PUT / DELETE | `src/app/services/*` (e.g. PUT in `review.service.ts`, `meal-plan.service.ts`, `recipe.service.ts`) |
| At least 5 pages (not counting login/register) | Home, Recipe Details, Post/Edit Recipe, Profile, Favorites, Meal Planner, Shopping List |
| Organized components | one folder per feature, child components (`recipe-card`, `recipe-reviews`, `recipe-comments`) |
| Data binding | interpolation, property binding, event binding, `@Input` + `<ng-content>` in `recipe-card` |
| Directives | built-in control flow `@if` / `@for`, `[class.x]`, custom `appImageFallback` directive |
| Pipes | built-in `date`, `number`, `uppercase`, `slice` + custom `cookingTime` and `stars` pipes |
| Services + dependency injection | one service per collection, injected in the constructors |
| Runs on a server | JSON Server (`npm run server`) + `ng serve` |
| Angular Material (bonus) | buttons, cards, form fields, inputs, selects, checkboxes, custom theme |

## Data (db.json)

| Collection | Fields |
|---|---|
| `users` | id, username, email, password (demo only) |
| `recipes` | id, userId, title, image, category, cuisine, cookingTime, nutrition {calories, protein, carbs, fat}, ingredients [{name, category}], steps[] |
| `favorites` | id, userId, recipeId |
| `mealPlans` | id, userId, day, meal, recipeId |
| `shoppingItems` | id, userId, name, category, purchased |
| `follows` | id, followerId, followingId |
| `likes` | id, userId, recipeId |
| `comments` | id, userId, recipeId, text, createdAt |
| `reviews` | id, userId, recipeId, rating (1-5), text, createdAt |

Lists used in dropdowns are in `src/app/models/recipe.ts` and `meal-plan.ts`
(recipe categories, cuisines, ingredient categories, days, meals).

Deleting a recipe also removes its favorites, meal plans, likes, comments and reviews
(JSON Server does this automatically because of the `recipeId` field).

Uploaded photos are saved inside `db.json` as text (data URL), so the limit is 1 MB per photo.

## Folder structure

```
src/app/
  auth/              login, register, auth.guard.ts             (Member 1)
  profile/           user profile + follow/unfollow             (Member 1)
  recipes/
    home/            feed + search/filters/sort                 (Members 2 + 3)
    recipe-card/     one recipe card (reused on many pages)     (Member 2)
    recipe-comments/ comments under a recipe                    (Member 2)
    recipe-details/  details + nutrition facts + likes          (Member 3)
    recipe-form/     post + edit form                           (Member 4)
    recipe-reviews/  ratings & reviews                          (Member 5)
  favorites/                                                    (Member 5)
  meal-planner/                                                 (Member 5)
  shopping-list/                                                (Member 6)
  shared/
    pipes/           cookingTime, stars                         (Member 6)
    directives/      appImageFallback                           (Member 6)
  services/          API calls (one service per collection)
  models/            simple interfaces + constants
  app.component.*    navbar (shared layout)
  app-routing.module.ts   shared - tell the team before changing
  app.module.ts           shared - tell the team before changing
db.json                   shared - tell the team before changing
```

## Important notes for Angular 22 (please don't remove)

- Every component has `changeDetection: ChangeDetectionStrategy.Eager`. In Angular 22 the default is
  `OnPush`, so without this the page does **not** refresh after data comes back from JSON Server
  (it stays on "Loading..."). Add the same line to any new component.
- `src/main.ts` passes `provideZoneChangeDetection()` to `bootstrapModule()`. NgModule apps must do it there.
- `app.module.ts` uses `provideHttpClient(withXhr())` so zone.js notices when each HTTP request finishes.
- The app uses only `ReactiveFormsModule` (no `FormsModule`), so every `<form>` needs `[formGroup]`.
- When saving many items at once (shopping list), send them one after another (`concatMap`), not all
  at the same time.

## Design (Figma/Axure, Member 1)

The university asks for a Figma or Axure prototype. It is made by Member 1 outside the code.
Screens: Login, Register, Home, Recipe Details (with reviews and comments), Post/Edit Recipe, Profile,
Favorites, Meal Planner, Shopping List. Use the same small palette as the app:

| Role | Color |
|---|---|
| Primary (navbar, main buttons) | Material orange palette (`mat.$orange-palette`) |
| Accent (category badges) | Material green palette (`mat.$green-palette`) |
| Stars | `#F59E0B` |
| Danger (Delete) | `#C62828` |
| Success messages | `#2E7D32` |
| Font | Roboto |

The theme is set in `src/material-theme.scss`.

## GitHub workflow

Branches: `main`, `integration`, and one feature branch per member:

| Branch | Member |
|---|---|
| `feature/auth` | 1 - Figma + Login/Register + Profile/Follow |
| `feature/home` | 2 - Home feed + cards + likes + comments |
| `feature/details-search` | 3 - Details + nutrition + search/filters |
| `feature/recipe-management` | 4 - Post/Edit/Delete + photo upload |
| `feature/favorites-planner` | 5 - Favorites + Meal Planner + Reviews |
| `feature/shopping-list` | 6 - Shopping list generation + shared pipes/directive + integration |

Rules: work only in your own feature files, push small commits, open a Pull Request into `integration`,
keep `integration` runnable, and merge `integration` into `main` for the final demo.

## Testing checklist

- [ ] App starts and all routes open.
- [ ] Login/Register forms validate required fields.
- [ ] Home page loads recipes with author, rating and likes.
- [ ] Search by title or ingredient, and each filter (category, cuisine, time, people I follow) works.
- [ ] Recipe details show ingredients, steps and nutrition facts.
- [ ] Like/unlike updates the count.
- [ ] Add a review (stars + text), update it, delete it; the average changes.
- [ ] Add a comment and delete your own comment.
- [ ] Profile shows posted recipes, followers and following; Follow/Unfollow updates the counts.
- [ ] Post a recipe with an uploaded photo and several ingredients; edit it; delete it.
- [ ] You can't edit someone else's recipe.
- [ ] Favorites can be added and removed.
- [ ] Meal Planner saves a recipe for a day and meal, including Snack.
- [ ] "Generate from meal plan" adds the ingredients grouped by category, with no duplicates.
- [ ] Shopping List supports manual add, purchased, delete and clear purchased.
- [ ] Refresh the browser and confirm saved data is still present.

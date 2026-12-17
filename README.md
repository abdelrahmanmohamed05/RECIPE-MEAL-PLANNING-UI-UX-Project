# Recipe & Meal Planning

A small Angular app for browsing recipes and planning meals. Built for the 2-day, 6-member team plan
(Angular with NgModules, Angular Material, JSON Server, Figma, GitHub).

## Run the project

You need **Node.js** (LTS). Then, inside this folder:

```bash
npm install          # install dependencies (first time only)
npm run server       # terminal 1: JSON Server on http://localhost:3000
npm start            # terminal 2: Angular on http://localhost:4200 (opens the browser)
```

`npm start` runs `ng serve --open`. If Angular CLI is installed globally (`npm install -g @angular/cli`)
you can also run `ng serve --open` directly.

**Demo account:** `demo@example.com` / `demo123` (or register a new one).
This is a demo backend only: never use a real password or real personal data.

API base URL (one place for the whole team): `src/environments/environment.ts` → `http://localhost:3000`.

## Features

| Feature | Route | Owner |
|---|---|---|
| Login / Register (demo only, with validation) | `/login`, `/register` | Member 1 |
| Home page with recipe cards | `/home` | Member 2 |
| Recipe details (ingredients + steps) | `/recipes/:id` | Member 3 |
| Title search + category filter | `/home` | Member 3 |
| Add / Edit / Delete recipe | `/recipes/new`, `/recipes/:id/edit` | Member 4 |
| Favorites (add from details page, remove from favorites page) | `/favorites` | Member 5 |
| Weekly meal planner (day + meal + recipe) | `/meal-planner` | Member 5 |
| Shopping list (add, mark purchased, delete) | `/shopping-list` | Member 6 |
| Navbar, routing, integration, testing | shared files | Member 6 |

Favorites, Meal Planner, Shopping List and Add/Edit need a logged-in user. If you are logged out,
these pages send you to `/login` and bring you back after login.

## Data (db.json)

| Collection | Fields |
|---|---|
| `users` | id, username, email, password (demo only) |
| `recipes` | id, title, image, category, cookingTime, ingredients[], steps[] |
| `favorites` | id, userId, recipeId |
| `mealPlans` | id, userId, day, meal, recipeId |
| `shoppingItems` | id, userId, name, purchased |

Sample data: 8 recipes, 1 demo user. Recipe categories: Breakfast, Main Dish, Salad, Soup, Dessert.
Deleting a recipe also removes the favorites and meal plans that point to it (JSON Server does this
automatically because of the `recipeId` field).

## Folder structure

```
src/app/
  auth/            login, register, auth.guard.ts        (Member 1)
  recipes/
    home/          home page + search/filter             (Members 2 + 3)
    recipe-card/   one recipe card                        (Member 2)
    recipe-details/                                       (Member 3)
    recipe-form/   add + edit form                        (Member 4)
  favorites/                                              (Member 5)
  meal-planner/                                           (Member 5)
  shopping-list/                                          (Member 6)
  services/        API calls (one service per collection)
  models/          simple interfaces + constants
  app.component.*  navbar (shared layout)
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

## Design (Figma, Member 1)

The Figma file is made by Member 1 outside the code. Screens: Login, Register, Home, Recipe Details,
Add/Edit Recipe, Favorites, Meal Planner, Shopping List. Use the same small palette as the app:

| Role | Color |
|---|---|
| Primary (navbar, main buttons) | Material orange palette (`mat.$orange-palette`) |
| Accent (category badges) | Material green palette (`mat.$green-palette`) |
| Danger (Delete) | `#C62828` |
| Success messages | `#2E7D32` |
| Font | Roboto |

The theme is set in `src/material-theme.scss`.

## GitHub workflow

Branches: `main`, `integration`, and one feature branch per member:

| Branch | Member |
|---|---|
| `feature/auth` | 1 - Figma + Login/Register |
| `feature/home` | 2 - Home + recipe cards |
| `feature/details-search` | 3 - Details + search |
| `feature/recipe-management` | 4 - Add/Edit/Delete |
| `feature/favorites-planner` | 5 - Favorites + Meal Planner |
| `feature/shopping-list` | 6 - Shopping list + integration |

Rules: work only in your own feature files, push small commits, open a Pull Request into `integration`,
keep `integration` runnable, and merge `integration` into `main` for the final demo.

## Testing checklist

- [ ] App starts and all routes open.
- [ ] Login/Register forms validate required fields.
- [ ] Home page loads recipes from JSON Server.
- [ ] Recipe card opens the correct details page.
- [ ] Search/category filter returns the expected recipes.
- [ ] Add, Edit, and Delete update the recipe list.
- [ ] Favorites can be added and removed.
- [ ] Meal Planner saves a selected recipe for a day and meal.
- [ ] Shopping List supports add, purchased, and delete.
- [ ] Refresh the browser and confirm saved data is still present.

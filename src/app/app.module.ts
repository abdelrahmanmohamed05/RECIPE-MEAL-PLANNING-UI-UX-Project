import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

// Angular Material - only the controls we actually use
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { FavoritesComponent } from './favorites/favorites.component';
import { MealPlannerComponent } from './meal-planner/meal-planner.component';
import { ProfileComponent } from './profile/profile.component';
import { HomeComponent } from './recipes/home/home.component';
import { RecipeCardComponent } from './recipes/recipe-card/recipe-card.component';
import { RecipeCommentsComponent } from './recipes/recipe-comments/recipe-comments.component';
import { RecipeDetailsComponent } from './recipes/recipe-details/recipe-details.component';
import { RecipeFormComponent } from './recipes/recipe-form/recipe-form.component';
import { RecipeReviewsComponent } from './recipes/recipe-reviews/recipe-reviews.component';
import { ImageFallbackDirective } from './shared/directives/image-fallback.directive';
import { CookingTimePipe } from './shared/pipes/cooking-time.pipe';
import { StarsPipe } from './shared/pipes/stars.pipe';
import { ShoppingListComponent } from './shopping-list/shopping-list.component';

// Shared file - tell the team before changing it.
@NgModule({
  declarations: [
    AppComponent,
    // pages
    LoginComponent,
    RegisterComponent,
    HomeComponent,
    RecipeDetailsComponent,
    RecipeFormComponent,
    ProfileComponent,
    FavoritesComponent,
    MealPlannerComponent,
    ShoppingListComponent,
    // child components
    RecipeCardComponent,
    RecipeReviewsComponent,
    RecipeCommentsComponent,
    // custom pipes and directives
    CookingTimePipe,
    StarsPipe,
    ImageFallbackDirective,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withXhr(): XMLHttpRequest is tracked by zone.js, so the page refreshes after each API call.
    provideHttpClient(withXhr()),
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

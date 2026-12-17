import { provideZoneChangeDetection } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app.module';

// NgModule apps must pass zone.js change detection here (not in AppModule providers),
// otherwise Angular 22 runs zoneless and the page does not refresh after HTTP calls.
platformBrowser()
  .bootstrapModule(AppModule, {
    applicationProviders: [provideZoneChangeDetection({ eventCoalescing: true })],
  })
  .catch((err) => console.error(err));

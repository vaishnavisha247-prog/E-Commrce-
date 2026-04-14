import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));


  /*bootstrapApplication(AppComponent, {
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: (auth: AuthService) => () =>
        auth.checkAuth().toPromise().then(user => {
          auth.setUser(user);
        }).catch(() => {}),
      deps: [AuthService],
      multi: true
    }
  ]
});*/
# PrimeNG Roma

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 7.1.1.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Deployment TLS

Both Docker deployment paths use `config/cert.pem`, `config/chain.pem`,
`config/fullchain.pem` (leaf certificate followed by the CA bundle), and
`config/privkey.pem`. Standalone Spring Boot uses
`../schools-verify-service/src/main/resources/keystore/keystore.p12` with alias
`tertiaryverify` and its existing configured password; the Docker profile keeps
TLS termination in Nginx.
The certificate renewed in October 2026 covers only
`tertiaryverify.dedicated.co.za` and expires on 9 May 2027. The Nginx certificate
directory named `schoolverify.dedicated.co.za` is only a storage path, not an
additional certified hostname.
Do not commit private keys or keystores. Rebuild and redeploy containers, or
repackage and restart the standalone backend, after renewal.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI README](https://github.com/angular/angular-cli/blob/master/README.md).

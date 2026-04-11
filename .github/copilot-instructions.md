# GitHub Copilot Instructions — School Verify System

> **Monorepo. Every module is connected. Every change has a ripple effect.**
> Read this file in full before generating any code.

---

## Table of Contents

1. [Application Context](#1-application-context)
2. [Monorepo Awareness Rules](#2-monorepo-awareness-rules)
3. [Backend — Spring Boot Guidelines](#3-backend--spring-boot-guidelines)
4. [⚠️ Frontend Synchronization Rules (CRITICAL)](#4-️-frontend-synchronization-rules-critical)
5. [Angular — PrimeNG Guidelines](#5-angular--primeng-guidelines)
6. [Flutter App Guidelines](#6-flutter-app-guidelines)
7. [API Contract Consistency](#7-api-contract-consistency)
8. [Change Propagation Workflow](#8-change-propagation-workflow)
9. [Naming Conventions](#9-naming-conventions)
10. [Code Generation Rules for Copilot](#10-code-generation-rules-for-copilot)
11. [Security & Authentication](#11-security--authentication)
12. [Known Patterns & Architecture Decisions](#12-known-patterns--architecture-decisions)

---

## 1. Application Context

**School Verify** is a multi-platform system that allows South African parents, learners, and officials to verify the legitimacy of educational institutions, report bogus schools, track investigations, and manage institutional data.

### Module Overview

| Module | Technology | Path | Purpose |
|---|---|---|---|
| `schools-verify-service` | Spring Boot 2.x + JPA + JWT | `/schools-verify-service` | REST API backend — **single source of truth** |
| `schools-verify-webapp-ng` | Angular 18 + PrimeNG | `/schools-verify-webapp-ng` | Admin & investigator web application |
| `schools-verify-app` | Flutter (Dart) | `/schools-verify-app` | Public-facing mobile application |

### Base API URL

```
Production:  https://tertiaryverify.dedicated.co.za:8084
Dev (local):  https://localhost:8084
Dev (emulator): http://10.0.2.2:8084
```

### API Namespaces

| Namespace | Controller | Access |
|---|---|---|
| `/api/auth` | `AuthController` | Public (login, forgot password) |
| `/api/schools-verify` | `SchoolsVerifyController` | Mixed (public + role-guarded) |
| `/api/user` | `UserController` | Authenticated users only |

### User Roles

| Role | Description |
|---|---|
| `ADMIN` | Full system access |
| `SPVS` | Supervisor — approves/rejects institutions |
| `INV` | Investigator — handles reported incidents |
| `USER` | Standard authenticated user |

### Core Principle

> **The Spring Boot backend is the single source of truth.**
> All data structures, validation rules, and business logic originate from the backend.
> Both Angular and Flutter are consumers — they must mirror the backend exactly.

---

## 2. Monorepo Awareness Rules

Treat this repository as a **single connected system**, not three independent projects.

### Before generating any code, always check:

- [ ] Does this change touch a DTO, request, or response model? → Update **both** Angular and Flutter
- [ ] Does this add or modify a REST endpoint? → Update **both** `SchoolsVerifyService` (Angular) and `SchoolsVerifyService` (Flutter)
- [ ] Does this change a validation rule (`@NotNull`, `@Email`, `@Pattern`, etc.)? → Replicate the same validation in Angular reactive forms and Flutter form validators
- [ ] Does this add a new entity or lookup table? → The `LookupService` (reflection-based) will pick it up automatically — but frontend dropdown options must still be updated
- [ ] Does this modify authentication/JWT logic? → Verify `sessionStorage` usage in Angular and session handling in Flutter

### Dependency Map

```
schools-verify-service (DTOs/contracts)
        │
        ├──► schools-verify-webapp-ng
        │         └── src/app/services/schools-verify.service.ts
        │         └── src/app/model/*.ts
        │
        └──► schools-verify-app
                  └── lib/service/schools_verify_service.dart
                  └── lib/model/*.dart
```

### Never:
- Generate a new backend DTO without creating corresponding frontend models in **both** clients
- Add a new endpoint without adding the corresponding method in **both** `SchoolsVerifyService` files
- Change a field name in a DTO without updating every place that field is used across all three modules
- Create duplicate service files or model files — extend existing ones

---

## 3. Backend — Spring Boot Guidelines

### Package Structure

```
com.sibiya.c
├── controllers/          # HTTP entry points — thin, delegate to services
├── service/              # Business logic layer
├── repository/
│   ├── entities/         # JPA repositories for main entities
│   └── lookups/          # JPA repositories for lookup tables
├── model/
│   ├── common/           # Shared interfaces (IDataEntity)
│   ├── dto/              # Request/Response DTOs (API layer)
│   ├── entities/         # JPA entity classes
│   ├── enums/            # Enumerations
│   ├── kafka/            # Kafka message models
│   └── lookups/          # Lookup table entities (Province, District, etc.)
├── payload/
│   ├── common/           # Shared payload types
│   └── entities/         # Auth payloads (LoginRequest, LoginResponse)
├── security/             # JWT filter, WebSecurityConfig, UserDetails
├── mail/                 # Email sending logic
├── scheduler/            # Scheduled tasks
└── utils/                # Utility classes
```

### Architecture Rules

- **Controller → Service → Repository**: never skip layers
- Controllers must be **thin** — no business logic; delegate everything to service classes
- Repositories use Spring Data JPA naming conventions (`findByX`, `countByX`, etc.)
- Use `@PreAuthorize` role annotations on all protected endpoints
- Use `@CrossOrigin(origins = "*", maxAge = 3600)` on all controllers
- Use `@AllArgsConstructor` constructor injection via Lombok, not field `@Autowired`
- Use `@Valid` on all `@RequestBody` parameters
- Log with SLF4J: `private static final Logger LOGGER = LoggerFactory.getLogger(ClassName.class);`

### DTO Rules

- All request DTOs go in `com.sibiya.c.model.dto`
- All authentication payloads go in `com.sibiya.c.payload`
- **Never expose JPA entities directly in API responses** — always map to a DTO
- DTOs use Lombok: `@Data @Builder @AllArgsConstructor @NoArgsConstructor`
- Auth payloads use `@Getter @Setter` (simpler, no builder needed)

### Standard Response Wrapper

Use `MessageResponse` for all mutation operations (POST, DELETE, PUT):

```java
// Success
return ResponseEntity.ok(
    MessageResponse.builder()
        .success(true)
        .message("Operation completed successfully")
        .build());

// Failure
return ResponseEntity.badRequest()
    .body(MessageResponse.builder()
        .success(false)
        .message("Descriptive error message")
        .build());
```

`MessageResponse` fields: `boolean success`, `String message`, `Object data`

### Validation Annotations

Use `javax.validation.constraints` on all DTO fields. Example pattern from this codebase:

```java
@NotNull(message = "Please enter your full name")
@NotBlank(message = "Please enter your full name")
@NotEmpty(message = "Please enter your full name")
@Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
@Pattern(regexp = "^(?=.*[a-zA-Z])(?!\\d+$).{2,}$", message = "Please enter a valid full name")
private String fullName;

@Email(message = "Please enter a valid email address")
private String email;

// South African cell number pattern used in this project:
@Pattern(regexp = "^(\\+27|0)[6-8]\\d{8}$", message = "Please enter a valid South African cell number")
private String cellNumber;
```

### Endpoint Naming Convention

```
GET    /api/{namespace}/find_{resource}           — fetch single/list
GET    /api/{namespace}/find_{resource}_by_{key}/{value} — fetch by key
GET    /api/{namespace}/get_{data_name}           — fetch computed/aggregate data
POST   /api/{namespace}/save_{resource}           — create or update
POST   /api/{namespace}/register_{resource}       — initial registration
POST   /api/{namespace}/approve_{resource}        — approval workflow
POST   /api/{namespace}/reject_{resource}         — rejection workflow
POST   /api/{namespace}/report_{resource}         — reporting workflow
DELETE /api/{namespace}/delete_{resource}_by_{key}/{value} — delete
```

### Lookup System

Lookup entities (Province, District, Circuit, etc.) all implement `IDataEntity` and share a common structure:

```java
// Required fields on ALL lookup entities:
private Long id;
private String code;
private String description;
private Date createDate;
private Date lastUpdateDate;
private User lastUpdateUser;
```

`LookupService` uses **reflection** to operate generically on any lookup class. When adding a new lookup entity:
1. Create the entity class in `com.sibiya.c.model.lookups`
2. Implement `IDataEntity`
3. Add all required fields with proper getters/setters (Lombok `@Getter @Setter`)
4. Create a JPA repository in `com.sibiya.c.repository.lookups`
5. No changes to `LookupService` are needed — it discovers classes by name

---

## 4. ⚠️ Frontend Synchronization Rules (CRITICAL)

> ### 🚨 THIS IS THE MOST IMPORTANT SECTION 🚨
>
> **WHENEVER a REST endpoint is added, modified, or removed — OR a DTO/request/response model changes — you MUST update BOTH the Angular web app AND the Flutter mobile app simultaneously.**
>
> Failing to do this will cause silent runtime failures and broken API contracts. There are no compile-time checks across these boundaries.

### Trigger → Action Matrix

| Backend Change | Angular Action | Flutter Action |
|---|---|---|
| New endpoint added | Add method to `schools-verify.service.ts` | Add method to `schools_verify_service.dart` |
| Endpoint URL changes | Update URL string in `schools-verify.service.ts` | Update URL string in `schools_verify_service.dart` |
| Endpoint removed | Remove/deprecate method in `schools-verify.service.ts` | Remove/deprecate method in `schools_verify_service.dart` |
| New field added to DTO | Add field to corresponding TypeScript interface/class | Add field to corresponding Dart model class |
| Field removed from DTO | Remove field from TypeScript model + all usages | Remove field from Dart model + all usages |
| Field renamed in DTO | Update TypeScript model + all usages + mapping functions | Update Dart model + all JSON key references |
| New required field with `@NotNull` | Add `Validators.required` to Angular reactive form | Add `validator:` to Flutter `TextFormField` |
| `@Email` validation added | Add `Validators.email` to Angular form | Add email regex validator in Flutter |
| `@Size(max=N)` added | Add `Validators.maxLength(N)` to Angular form | Add `maxLength` input decoration in Flutter |
| `@Pattern(regexp=X)` added | Add `Validators.pattern(X)` to Angular form | Add regex validator in Flutter |
| New role required (`@PreAuthorize`) | Guard Angular route and hide UI element | Handle 403 response in Flutter |
| New lookup entity added | Update dropdown-fetching calls if applicable | Update dropdown-fetching calls if applicable |

### Step-by-Step Synchronization Checklist

When ANY backend DTO or endpoint changes, work through this checklist:

```
□ 1. Update backend DTO / endpoint
□ 2. Update Angular model in src/app/model/
□ 3. Update Angular service method in src/app/services/schools-verify.service.ts
□ 4. Update Angular mapping function (mapInstitution, mapReportedInstitution, etc.)
□ 5. Update Angular reactive form validators to match new validation rules
□ 6. Update Angular component HTML template if new fields are displayed
□ 7. Update Flutter model in lib/model/
□ 8. Update Flutter service method in lib/service/schools_verify_service.dart
□ 9. Update Flutter JSON deserialization (inst['fieldName'] ?? '')
□ 10. Update Flutter form validators if validation changed
□ 11. Update Flutter UI widget if new fields are displayed
□ 12. Test the full round-trip: Flutter → API → Angular → API
```

---

## 5. Angular — PrimeNG Guidelines

### Service Communication

All HTTP calls go through a single service: `src/app/services/schools-verify.service.ts`

```typescript
// Base URLs — must match backend application.properties server.port
private hostName    = 'https://tertiaryverify.dedicated.co.za:8084/api/schools-verify';
private authHostName = 'https://tertiaryverify.dedicated.co.za:8084/api/auth';
private userHostName = 'https://tertiaryverify.dedicated.co.za:8084/api/user';
```

**When adding a new endpoint**, add a dedicated typed method AND consider whether the generic methods can be used:

```typescript
// Preferred for typed, well-known endpoints:
findInstitutionByUuid(uuid: string): Observable<InstitutionDetails> {
  const headers = this.buildAuthHeaders();
  return this.http.get<InstitutionDetails>(
    `${this.hostName}/find_institution_by_uuid/${uuid}`,
    { headers }
  ).pipe(catchError(this.handleError));
}

// Generic methods exist for quick calls — use only when a dedicated method is overkill:
// schoolsVerifyGenericGet(serviceName: string)
// schoolsVerifyGenericPost(serviceName: string, requestBody: any)
// schoolsVerifyGenericDelete(serviceName: string)
// userGenericGet(serviceName: string)
// userGenericPost(serviceName: string, requestBody: any)
```

### Authentication Headers

Always include auth headers for protected endpoints:

```typescript
private buildAuthHeaders(): HttpHeaders {
  return new HttpHeaders({
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + this.getToken(),
  });
}
```

Token and session management:
- JWT stored in `sessionStorage` under key `authToken`
- User ID stored in `sessionStorage` under key `userId`
- Full user object stored under key `user`
- Use `this.getToken()` and `this.getUserId()` helper methods from `SchoolsVerifyService`
- On logout, clear all three keys via `this.logOut()`

### Model/Interface Rules

- Place all models in `src/app/model/`
- Use TypeScript **classes** for models (as already established in this project)
- All fields should be optional (`field?: type`) to safely handle partial API responses
- Field names must **exactly match** the JSON keys returned by the backend

```typescript
// Pattern used in this project — keep consistent:
export class InstitutionDetails {
  id?: number;
  name?: string;
  natEmis?: string;
  // ... mirror the backend InstitutionDetails DTO exactly
}
```

### Reactive Forms

- Always use `ReactiveFormsModule` (already imported in `AppModule`)
- Create `FormGroup` with `FormControl` and `Validators` that **match backend validation rules**
- Show validation messages using PrimeNG message components

```typescript
// Match backend @NotNull + @Size(min=2, max=100) + @Pattern:
fullName: new FormControl('', [
  Validators.required,
  Validators.minLength(2),
  Validators.maxLength(100),
  Validators.pattern('^(?=.*[a-zA-Z])(?!\\d+$).{2,}$')
]),

// Match backend @Email:
email: new FormControl('', [Validators.required, Validators.email]),

// Match backend SA cell pattern:
cellNumber: new FormControl('', [
  Validators.pattern('^(\\+27|0)[6-8]\\d{8}$')
]),
```

### PrimeNG Component Usage

Use these PrimeNG components consistently:

| Use Case | PrimeNG Component |
|---|---|
| Data grids | `p-table` (`TableModule`) |
| Dropdown / select | `p-dropdown` (`DropdownModule`) |
| Input fields | `pInputText` (`InputTextModule`) |
| Buttons | `p-button` (`ButtonModule`) |
| Dialogs / modals | `p-dialog` (`DialogModule`) |
| Notifications | `p-toast` + `MessageService` (`ToastModule`) |
| Confirmation | `p-confirmDialog` (`ConfirmDialogModule`) |
| Loading states | `p-skeleton` (`SkeletonModule`) |
| Tabs | `p-tabView` (`TabViewModule`) |
| File uploads | `p-fileUpload` (`FileUploadModule`) |

`MessageService` is already registered as a provider in `AppModule`. Inject and use it for all user notifications. Do not use browser `alert()`.

### Error Handling

```typescript
// Standard error handler (already in SchoolsVerifyService — reuse):
private handleError(error: any): Observable<never> {
  console.error('An error occurred:', error);
  return throwError('Something bad happened; please try again later.');
}
```

For user-visible errors, use `MessageService`:

```typescript
this.messageService.add({
  severity: 'error',
  summary: 'Error',
  detail: 'A descriptive error message here'
});
```

---

## 6. Flutter App Guidelines

### Architecture

```
lib/
├── main.dart               # App entry point, Provider setup
├── model/                  # Data models (mirror backend DTOs)
│   ├── institution.dart
│   ├── reported_institution.dart
│   ├── welcome_data.dart
│   └── ...
├── service/                # API service layer
│   ├── schools_verify_service.dart   # All HTTP calls
│   └── session_provider.dart         # Session/UUID management
├── pages/                  # UI screens (widgets)
├── validator/              # Form validation helpers
├── res/                    # Resource constants
└── icon/                   # Custom icons
```

### Service Layer Rules

All HTTP calls go through `lib/service/schools_verify_service.dart`.

```dart
// Base URL — must match backend:
static String hostName = "https://154.0.166.216:8084/api/schools-verify";
// Auth endpoints would use: https://154.0.166.216:8084/api/auth
// User endpoints would use: https://154.0.166.216:8084/api/user
```

**When adding a new endpoint**, add a `static Future<T>` method:

```dart
static Future<bool> newOperation({
  required String param1,
  required String param2,
}) async {
  final url = Uri.parse('$hostName/new_endpoint');
  final data = {
    'param1': param1,
    'param2': param2,
  };

  try {
    final response = await http.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: json.encode(data),
    );

    if (response.statusCode == 200) {
      return true;
    } else {
      return false;
    }
  } catch (e) {
    print("An error occurred: $e");
    return false;
  }
}
```

### Model Rules

- Place all models in `lib/model/`
- Use plain Dart classes with named constructor parameters
- All fields should use `required` keyword or be nullable (`String?`) based on backend DTO
- JSON keys must **exactly match** backend JSON field names (camelCase, as serialized by Jackson)
- Use `?? ''` default values for nullable String fields from JSON

```dart
// Pattern used in this project — keep consistent:
class Institution {
  int id;
  String name;
  String natEmis;
  // ... all fields matching backend InstitutionDetails DTO

  Institution({
    required this.id,
    required this.name,
    required this.natEmis,
    // ...
  });
}
```

### JSON Deserialization Pattern

```dart
// Standard pattern from this codebase:
final institution = Institution(
  id: inst['id'],
  name: inst['name'] ?? '',
  natEmis: inst['natEmis'] ?? '',
  // Always use ?? '' for String fields that might be null
  // Always use ?? 0 for numeric fields that might be null
  // Always use ?? false for boolean fields that might be null
);
```

### Session Management

`SessionProvider` extends `ChangeNotifier` and is registered as a Provider at app root.
It generates a UUID v4 session ID used for statistic tracking:

```dart
// Accessing session ID in a widget:
final sessionId = Provider.of<SessionProvider>(context).sessionId;

// Saving a statistic event:
SchoolsVerifyService.saveStatistic(
  title: 'PAGE_VIEW',
  description: 'User viewed institution details',
  sessionId: sessionId,
);
```

### Image Handling

Images are uploaded as Base64-encoded strings. Use the existing compression utility:

```dart
// Compress before upload (already in SchoolsVerifyService):
final thumbBytes = await SchoolsVerifyService.compressImageToThumbnail(selectedFile);
final base64Image = base64Encode(thumbBytes!);
// Then include 'image': base64Image in the request body
```

Default compression: `width=150, height=150, quality=70, format=JPEG`

### Form Validation

Validators live in `lib/validator/`. Align them with backend constraints:

```dart
// Match backend @NotNull + @NotBlank:
validator: (value) {
  if (value == null || value.trim().isEmpty) {
    return 'This field is required';
  }
  return null;
},

// Match backend SA cell pattern:
validator: (value) {
  final regex = RegExp(r'^(\+27|0)[6-8]\d{8}$');
  if (!regex.hasMatch(value ?? '')) {
    return 'Please enter a valid South African cell number';
  }
  return null;
},
```

---

## 7. API Contract Consistency

### The Contract

```
Backend DTO field name  ==  Angular model field name  ==  Flutter JSON key  ==  Flutter model field name
```

Any deviation from this causes silent bugs. JSON serialization by Spring Boot (Jackson) uses **camelCase** by default.

### Field Mapping Reference

For **Institution/School** data — the primary domain object:

| Backend DTO Field | Angular Model Field | Flutter JSON Key | Flutter Model Field |
|---|---|---|---|
| `id` | `id` | `inst['id']` | `id` |
| `officialInstitutionName` → mapped to `name` | `name` | `inst['name']` | `name` |
| `natEmis` | `natEmis` | `inst['natEmis']` | `natEmis` |
| `instStatus` | `instStatus` | `inst['instStatus']` | `instStatus` |
| `province` | `province` | `inst['province']` | `province` |
| `sector` | `sector` | `inst['sector']` | `sector` |
| `gisLongitude` | `gisLongitude` | `inst['gisLongitude']` | `gisLongitude` |
| `gisLatitude` | `gisLatitude` | `inst['gisLatitude']` | `gisLatitude` |

> ⚠️ Note: The Flutter model currently has inconsistencies (`componetNo` typo, `femorcationFrom`/`femorcationTo` vs backend `demarcationFrom`/`demarcationTo`, `oldNATEMIS`/`newNATEMIS` vs `oldNatEmis`/`newNatEmis`). When touching these models, fix the field names to exactly match the backend.

### For Reported Institution data:

| Backend DTO Field | Angular / Flutter Field |
|---|---|
| `success` | `success` |
| `id` | `id` |
| `institutionName` | `institutionName` |
| `knownAs` | `knownAs` |
| `refNumber` | `refNumber` |
| `investigatorFeedback` | `investigatorFeedback` |
| `status` | `status` |
| `additionalInfo` | `additionalInfo` |
| `createDate` | `createDate` |
| `lastUpdateDate` | `lastUpdateDate` |

### Serialization Rules

- Spring Boot uses Jackson with default camelCase — no special config needed
- `Date` fields are serialized as timestamps (milliseconds) by default
- Enums are serialized by `.name()` (uppercase string)
- `@Lob` fields (e.g., `image` in `ReportIncidentRequest`) carry Base64 strings
- No `@JsonProperty` renaming is used in this codebase — keep it that way

---

## 8. Change Propagation Workflow

Follow this workflow exactly when making backend changes:

### Step 1 — Backend DTO Change

```
1a. Modify the DTO class in com.sibiya.c.model.dto or com.sibiya.c.payload
1b. Add/update @NotNull, @Email, @Pattern, @Size annotations if validation changes
1c. Update the service method that uses the DTO
1d. Update the controller endpoint signature if needed
```

### Step 2 — Angular Update

```
2a. Open src/app/model/ → find or create the matching TypeScript class
2b. Add/remove/rename fields to exactly match the updated DTO
2c. Open src/app/services/schools-verify.service.ts
2d. Update the service method (URL, request body, response mapping)
2e. Update the mapXxx() private mapping function if one exists for this type
2f. Open the Angular component(s) that use this endpoint
2g. Update FormGroup validators to match new validation constraints
2h. Update template bindings for new/removed fields
```

### Step 3 — Flutter Update

```
3a. Open lib/model/ → find or create the matching Dart class
3b. Add/remove/rename fields to match the updated DTO
3c. Open lib/service/schools_verify_service.dart
3d. Update the static method (URL, request body Map, JSON deserialization)
3e. Update inst['fieldName'] ?? '' for every new field
3f. Open the Flutter page(s) that use this endpoint
3g. Update TextFormField validators to match new validation constraints
3h. Update UI widgets for new/removed fields
```

### Step 4 — Verification

```
4a. Confirm all three modules compile without errors
4b. Verify JSON field names match end-to-end
4c. Verify validation error messages are consistent across layers
4d. Test the complete flow: Mobile → API → Web Admin → API
```

---

## 9. Naming Conventions

### Backend (Java)

| Element | Convention | Example |
|---|---|---|
| Request DTOs | PascalCase + Request suffix | `RegisterInstitutionRequest` |
| Response DTOs | PascalCase + Response suffix | `InstitutionDetails`, `WelcomeDataResponse` |
| Enum classes | PascalCase + Enum suffix | `ApprovalStatusEnum`, `UsersStatusEnum` |
| Entity classes | PascalCase, no suffix | `Institution`, `User`, `Province` |
| Controller classes | PascalCase + Controller suffix | `SchoolsVerifyController` |
| Service classes | PascalCase + Service suffix | `SchoolVerifyService`, `LookupService` |
| Repository interfaces | PascalCase + Repository suffix | `InstitutionRepository` |
| REST endpoint paths | snake_case | `/find_accredited_institutions` |
| DTO fields | camelCase | `officialInstitutionName`, `natEmis` |
| Entity columns | snake_case via `@Column(name=)` | `create_date`, `last_update_date` |

### Angular (TypeScript)

| Element | Convention | Example |
|---|---|---|
| Model classes | PascalCase | `InstitutionDetails`, `ReportedInstitution` |
| Model files | kebab-case | `institution-details.ts` |
| Service classes | PascalCase + Service suffix | `SchoolsVerifyService` |
| Service files | kebab-case + .service.ts | `schools-verify.service.ts` |
| Component classes | PascalCase + Component suffix | `AddSchoolComponent` |
| Component files | kebab-case + .component.ts | `add-school.component.ts` |
| Interface/model fields | camelCase (match backend exactly) | `officialInstitutionName` |
| Observable variables | camelCase + $ suffix | `institutions$`, `userUpdated$` |
| Environment keys | camelCase | `production`, `apiBaseUrl` |

### Flutter (Dart)

| Element | Convention | Example |
|---|---|---|
| Model classes | PascalCase | `Institution`, `ReportedInstitution` |
| Model files | snake_case.dart | `institution.dart`, `welcome_data.dart` |
| Service classes | PascalCase + Service suffix | `SchoolsVerifyService` |
| Service files | snake_case.dart | `schools_verify_service.dart` |
| Page/Widget classes | PascalCase + Page/Widget | `SearchInstitutionPage` |
| Page files | snake_case.dart | `search_institution.dart` |
| Model fields | camelCase (match backend JSON exactly) | `natEmis`, `instStatus` |
| Static service methods | camelCase | `fetchAccreditedInstitutions()` |
| Provider classes | PascalCase + Provider suffix | `SessionProvider` |

### Cross-Platform Field Names

Field names must be **identical** across all three layers:

```
Backend Java DTO     Angular TypeScript   Flutter Dart
─────────────────    ──────────────────   ─────────────
officialInstitutionName  name             name           ← (intentional rename via mapping)
natEmis              natEmis              natEmis
instStatus           instStatus           instStatus
gisLongitude         gisLongitude         gisLongitude
reporterName         reporterName         reporterName
reporterEmail        reporterEmail        reporterEmail
```

---

## 10. Code Generation Rules for Copilot

### General Rules

1. **Prefer modifying existing files** over creating new ones. This codebase has established patterns — extend them.
2. **Check all three modules** before generating code for any one module.
3. **Never introduce new frameworks** unless explicitly requested (e.g., no NgRx, no Bloc, no additional HTTP libraries).
4. **Maintain consistency** with existing code style, annotations, and patterns already present.
5. **Generate production-ready code** — no TODOs in critical paths, no hardcoded test data.
6. **Preserve existing comments** and Javadoc where present.

### When Adding a New Feature

```
1. Start with the backend DTO (the source of truth)
2. Define validation rules in the DTO
3. Create/update the service method
4. Create/update the controller endpoint
5. THEN update Angular model → service method → component → form validators
6. THEN update Flutter model → service method → page → form validators
7. All three changes go in the same logical commit/PR
```

### When Generating Backend Code

```java
// ✅ DO: Use Lombok annotations
@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class NewRequest {
  @NotNull private Long userId;
  @NotBlank @Email private String email;
}

// ✅ DO: Use constructor injection
@Service
@AllArgsConstructor
public class NewService {
  private final NewRepository newRepository;
}

// ✅ DO: Return ResponseEntity with MessageResponse
return ResponseEntity.ok(MessageResponse.builder()
    .success(true).message("Done").build());

// ❌ DON'T: Return raw entities
// ❌ DON'T: Use @Autowired field injection
// ❌ DON'T: Skip @Valid on @RequestBody parameters
```

### When Generating Angular Code

```typescript
// ✅ DO: Use typed Observables
fetchData(): Observable<InstitutionDetails[]> { ... }

// ✅ DO: Use ReactiveFormsModule for forms
this.form = this.fb.group({ field: ['', Validators.required] });

// ✅ DO: Use PrimeNG components for UI
// <p-table>, <p-dialog>, <p-dropdown>, <p-button>, <p-toast>

// ✅ DO: Handle errors with catchError
.pipe(catchError(this.handleError))

// ❌ DON'T: Use Template-driven forms (use Reactive)
// ❌ DON'T: Use any[] types — use proper interfaces/classes
// ❌ DON'T: Add new base URL strings — use the three existing hostName fields
// ❌ DON'T: Store sensitive data in localStorage — use sessionStorage
```

### When Generating Flutter Code

```dart
// ✅ DO: Use static Future<T> methods in SchoolsVerifyService
static Future<bool> newOperation({required String param}) async { ... }

// ✅ DO: Use try/catch for all HTTP calls
try {
  final response = await http.post(url, ...);
  return response.statusCode == 200;
} catch (e) {
  print("Error: $e");
  return false;
}

// ✅ DO: Use ?? defaults in JSON deserialization
name: inst['name'] ?? '',

// ✅ DO: Use named required constructor parameters
NewModel({ required this.id, required this.name });

// ❌ DON'T: Use print() for production error logging — use proper logging
// ❌ DON'T: Hardcode strings — use constants from lib/res/
// ❌ DON'T: Add a second HTTP client library — use package:http already imported
```

---

## 11. Security & Authentication

### JWT Flow

1. User calls `POST /api/auth/login` with `{ username, password }`
2. Backend validates, returns `LoginResponse`: `{ token, type: "Bearer", id, username, email, roles, changePassword, menuOptions }`
3. Angular stores `token` in `sessionStorage['authToken']`, `id` in `sessionStorage['userId']`, full response in `sessionStorage['user']`
4. All subsequent requests include `Authorization: Bearer {token}` header
5. JWT expiry: 24 hours (86400000 ms) — use `/api/auth/refresh_token_expiry_time/{email}` to refresh

### Role-Based UI

| Role Check | Angular | Flutter |
|---|---|---|
| Get current user roles | Parse `sessionStorage['user'].roles` | N/A (mobile is public-facing) |
| Show admin-only features | Conditionally render based on role | N/A |
| Handle 403 Forbidden | Redirect to access denied page (`AppAccessdeniedComponent`) | Show error message |
| Handle 401 Unauthorized | Clear session, redirect to login | N/A |

### Security Rules for Code Generation

- Never log JWT tokens, passwords, or sensitive fields
- Never expose entity passwords, even hashed, in API responses
- Always use `@PreAuthorize` for non-public endpoints
- The `/api/auth/**` and `/api/schools-verify/**` namespaces are public (as per `WebSecurityConfig`)
- All `/api/user/**` endpoints require authentication

---

## 12. Known Patterns & Architecture Decisions

### Generic Lookup System

The `LookupService` uses **Java reflection** to handle all lookup tables generically. This is a deliberate architectural decision. Do **not** refactor it to individual service methods without explicit instruction.

```java
// Triggers: GET /api/schools-verify/get_lookup_data/{entityName}
// entityName must match exactly a class in com.sibiya.c.model.lookups
// e.g., "Province", "District", "Circuit", "Ward", etc.
```

Angular usage:
```typescript
this.schoolsVerifyService.getLookupData('Province').subscribe(data => { ... });
```

### Generic API Calls

For quick admin features, generic HTTP methods exist in Angular's `SchoolsVerifyService`:
```typescript
schoolsVerifyGenericGet('/endpoint')        // → GET /api/schools-verify/endpoint
schoolsVerifyGenericPost('/endpoint', body) // → POST /api/schools-verify/endpoint
schoolsVerifyGenericDelete('/endpoint')     // → DELETE /api/schools-verify/endpoint
userGenericGet('/endpoint')                 // → GET /api/user/endpoint
userGenericPost('/endpoint', body)          // → POST /api/user/endpoint
```

### Task Polling

The Angular app polls for user tasks every 5 seconds:
```typescript
startPollingTasks(): Observable<any> // Uses timer(0, 5000) + switchMap
```
Do not add additional polling loops. Use this pattern if new polling is needed.

### Statistic Tracking

All meaningful user actions (page views, searches, etc.) should be tracked:

**Angular:**
```typescript
this.schoolsVerifyService.saveStatistic('EVENT_TITLE', 'Description', sessionId);
```

**Flutter:**
```dart
SchoolsVerifyService.saveStatistic(
  title: 'EVENT_TITLE',
  description: 'Description',
  sessionId: sessionId,
);
```

The backend `StatisticRequest` expects: `title`, `echoRef` (session ID), `description`, `channel` ('WEB APP' or 'MOBILE APP').

### File Upload (Profile Images)

Images are compressed client-side before upload:
- **Flutter**: `FlutterImageCompress` → Base64 encoded → sent as `String image` field
- **Angular**: PrimeNG `p-fileUpload` → Base64 encoded → sent via `POST /api/user/update_profile_image`
- Backend stores in `ImageModel` entity as a `@Lob` TEXT column

### Email Notifications

Backend sends emails via `MailSender` service using HTML templates in `src/main/resources/emailTemplate/`. Do not hardcode email content in service/controller code — use or extend the template system.

---

*Last updated: April 2026 — School Verify System v1.0*
*Maintainer: See project README for contact information*


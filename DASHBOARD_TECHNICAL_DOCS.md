# Angular Dashboard Implementation - Technical Documentation

## Overview

The School Verify System dashboard has been upgraded from static hardcoded data to a dynamic, backend-driven interface. This document provides technical details for developers and maintainers.

---

## Architecture

### Three-Layer Architecture

```
┌─────────────────────────────────────────────┐
│   Dashboard Component                       │
│  (dashboarddemo.component.ts & .html)       │
│                                              │
│  Responsibilities:                          │
│  - Load data on init                        │
│  - Display loading state                    │
│  - Handle errors                            │
│  - Map data to charts                       │
│  - Render UI                                │
└──────────────┬──────────────────────────────┘
               │
               │ Calls
               ↓
┌─────────────────────────────────────────────┐
│   SchoolsVerifyService                      │
│  (schools-verify.service.ts)                │
│                                              │
│  Responsibilities:                          │
│  - HTTP communication                       │
│  - JWT token injection                      │
│  - Response mapping                         │
│  - Error handling                           │
└──────────────┬──────────────────────────────┘
               │
               │ HTTP GET
               ↓
┌─────────────────────────────────────────────┐
│   Backend API Endpoint                      │
│  GET /api/schools-verify/                   │
│      get_dashboard_statistics               │
│                                              │
│  Responsibilities:                          │
│  - Query database                           │
│  - Calculate statistics                     │
│  - Build response                           │
│  - Return JSON                              │
└─────────────────────────────────────────────┘
```

---

## Component Implementation

### File: `src/app/demo/view/dashboarddemo.component.ts`

#### Initialization Flow
```typescript
export class DashboardDemoComponent implements OnInit {
    // Properties
    dashboardStats: DashboardStatistics = {};      // Stores API response
    isLoading: boolean = true;                     // Loading indicator
    errorMessage: string = '';                     // Error message

    incidentsChartData: any;                       // Chart 1 data
    schoolsChartData: any;                         // Chart 2 data
    tasksChartData: any;                           // Chart 3 data
    options: any;                                  // Chart options (colors, etc.)

    platformId = inject(PLATFORM_ID);             // For SSR check

    constructor(
        private cd: ChangeDetectorRef,            // Manual change detection
        private schoolsVerifyService: SchoolsVerifyService  // API calls
    ) { }

    ngOnInit() {
        // Called when component loads
        this.loadDashboardStatistics();
    }
}
```

#### Data Loading Method
```typescript
loadDashboardStatistics(): void {
    // Calls service method that does HTTP GET
    this.schoolsVerifyService.getDashboardStatistics().subscribe(
        // Success handler
        (stats: DashboardStatistics) => {
            this.dashboardStats = stats;      // Store response
            this.initCharts();                // Transform for charts
            this.isLoading = false;           // Hide skeleton loader
            this.cd.markForCheck();           // Notify Angular to update
        },
        // Error handler
        (error: any) => {
            console.error('Dashboard API error:', error);
            this.errorMessage = 'Failed to load dashboard data. Please try again.';
            this.isLoading = false;
            this.cd.markForCheck();
        }
    );
}
```

#### Chart Initialization Method
```typescript
initCharts() {
    // Only run in browser (not on server-side rendering)
    if (isPlatformBrowser(this.platformId)) {
        const textColor = "#85929e";

        // Transform incidents chart data from backend format to PrimeNG format
        if (this.dashboardStats.incidentsChartData) {
            this.incidentsChartData = {
                labels: this.dashboardStats.incidentsChartData.labels || [],
                datasets: [{
                    data: this.dashboardStats.incidentsChartData.data || [],
                    backgroundColor: this.dashboardStats.incidentsChartData.backgroundColor
                        || ["#d7bde2", "#f5b7b1", "#0b5345"],
                    hoverBackgroundColor: this.dashboardStats.incidentsChartData.hoverBackgroundColor
                        || ["#ebdef0", "#fadbd8", "#d5f5e3"]
                }]
            };
        }

        // Similar transformation for schoolsChartData and tasksChartData...

        // Chart configuration
        this.options = {
            cutout: '60%',  // Doughnut chart inner cutout %
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            }
        };

        this.cd.markForCheck();  // Notify Angular to update view
    }
}
```

---

## Template Implementation

### File: `src/app/demo/view/dashboard.component.html`

#### Error Display Section
```html
<div class="col-12" *ngIf="errorMessage">
    <div class="card" style="background-color: #fadbd8; border: 1px solid #f5b7b1;">
        <p style="color: #a93226;">{{ errorMessage }}</p>
    </div>
</div>
```
**Explanation**: Shows only if `errorMessage` property is not empty

#### Loading State Section
```html
<div class="col-12" *ngIf="isLoading">
    <div class="card">
        <p-skeleton height="4rem" class="mb-2"></p-skeleton>
        <p-skeleton height="3rem"></p-skeleton>
    </div>
</div>
```
**Explanation**: Shows skeleton loaders while `isLoading` is true

#### Statistics Cards Section (Example: Schools)
```html
<div class="col-12 md:col-6 lg:col-3" *ngIf="!isLoading">
    <div class="overview-box card">
        <div class="overview-box-value" style="color: #1b4f72;">
            {{ dashboardStats.totalSchools || 0 }}
        </div>
        <div class="overview-box-title" style="color: #1b4f72;">
            NUMBER OF SCHOOLS
        </div>
        <img src="assets/layout/images/dashboard/graph-tasks.svg" alt="">
    </div>
</div>
```
**Explanation**:
- Only renders when NOT loading (`*ngIf="!isLoading"`)
- `{{ dashboardStats.totalSchools || 0 }}` uses `||` operator as fallback to 0 if undefined
- Responsive: `col-12` (mobile full width) → `md:col-6` (tablet half) → `lg:col-3` (desktop 1/4)

#### Chart Display Section (Example: Incidents)
```html
<div class="col-12 xl:col-4" *ngIf="!isLoading">
    <div class="card">
        <h5 class="card" style="text-align: center;">Reported Incidents</h5>
        <div class="flex justify-center">
            <p-chart type="doughnut" [data]="incidentsChartData" [options]="options"
                     class="w-full md:w-[30rem]" />
        </div>
        <h6 style="color: #566573;text-align: center;">
            Total number of incidents: {{ dashboardStats.totalReportedIncidents || 0 }}
        </h6>
    </div>
</div>
```
**Explanation**:
- `[data]="incidentsChartData"` - Two-way binding to component property
- `[options]="options"` - Chart configuration
- `{{ dashboardStats.totalReportedIncidents || 0 }}` - Display total count

---

## Service Integration

### SchoolsVerifyService Method

**Location**: `src/app/services/schools-verify.service.ts`

```typescript
getDashboardStatistics(): Observable<DashboardStatistics> {
    // Build HTTP headers with auth token
    const headers = new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + this.getToken(),
    });

    // Make HTTP GET request to backend
    return this.http.get<DashboardStatistics>(
        `${this.hostName}/get_dashboard_statistics`,  // Endpoint
        { headers }                                    // Auth headers
    ).pipe(
        // Transform response if needed
        map((data: any) => this.mapDashboardStatistics(data)),
        // Handle errors
        catchError(this.handleError)
    );
}

// Private mapping function (transforms backend response)
private mapDashboardStatistics(data: any): DashboardStatistics {
    return {
        totalSchools: data.totalSchools ?? 0,
        totalLearners: data.totalLearners ?? 0,
        totalEducators: data.totalEducators ?? 0,
        totalOpenSchools: data.totalOpenSchools ?? 0,
        totalReportedIncidents: data.totalReportedIncidents ?? 0,
        totalReportedSchools: data.totalReportedSchools ?? 0,
        totalOpenTasks: data.totalOpenTasks ?? 0,
        incidentsChartData: data.incidentsChartData,
        schoolsChartData: data.schoolsChartData,
        tasksChartData: data.tasksChartData,
        success: data.success ?? false,
        errorMessage: data.errorMessage ?? ''
    };
}
```

---

## Data Models

### DashboardStatistics Model
**File**: `src/app/model/dashboard-stats.ts`

```typescript
export class DashboardStatistics {
    totalSchools?: number;              // Count of all institutions
    totalLearners?: number;             // Sum of all learner counts
    totalEducators?: number;            // Sum of all educator counts
    totalOpenSchools?: number;          // Count of institutions with status='OPEN'
    totalReportedIncidents?: number;    // Count of reported incidents
    totalReportedSchools?: number;      // Distinct count of reported schools
    totalOpenTasks?: number;            // Count of open investigator tasks
    incidentsChartData?: DashboardChartData;     // Chart data object
    schoolsChartData?: DashboardChartData;       // Chart data object
    tasksChartData?: DashboardChartData;         // Chart data object
    success?: boolean;                  // Request success flag
    errorMessage?: string;              // Error message if failed
}
```

### DashboardChartData Model
**File**: `src/app/model/dashboard-chart-data.ts`

```typescript
export class DashboardChartData {
    labels?: string[];              // Chart legend labels (e.g., ["Approved", "Pending", "Rejected"])
    data?: number[];                // Data values (e.g., [10, 5, 3])
    backgroundColor?: string[];     // Fill colors (e.g., ["#d7bde2", "#f5b7b1", "#0b5345"])
    hoverBackgroundColor?: string[]; // Hover colors (e.g., ["#ebdef0", "#fadbd8", "#d5f5e3"])
}
```

---

## Backend Endpoint

### GET /api/schools-verify/get_dashboard_statistics

**Controller**: `SchoolsVerifyController.java`
```java
@GetMapping("/get_dashboard_statistics")
@PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
public DashboardStatisticsResponse getDashboardStatistics() {
    return schoolVerifyService.getDashboardStatistics();
}
```

**Service**: `SchoolVerifyService.java`
```java
public DashboardStatisticsResponse getDashboardStatistics() {
    // Queries database and calculates statistics
    // Returns response with all metrics and chart data
}
```

**Response Format**:
```json
{
    "totalSchools": 158,
    "totalLearners": 48293,
    "totalEducators": 3214,
    "totalOpenSchools": 142,
    "totalReportedIncidents": 23,
    "totalReportedSchools": 12,
    "totalOpenTasks": 7,
    "incidentsChartData": {
        "labels": ["Approved", "Pending", "Rejected"],
        "data": [10, 5, 8],
        "backgroundColor": ["#d7bde2", "#f5b7b1", "#0b5345"],
        "hoverBackgroundColor": ["#ebdef0", "#fadbd8", "#d5f5e3"]
    },
    "schoolsChartData": { /* similar structure */ },
    "tasksChartData": { /* similar structure */ },
    "success": true,
    "errorMessage": ""
}
```

---

## RxJS Operators Used

| Operator | Purpose | Where Used |
|----------|---------|-----------|
| `subscribe()` | Listen to Observable and handle response | `loadDashboardStatistics()` |
| `map()` | Transform response before component receives it | `SchoolsVerifyService` |
| `catchError()` | Handle HTTP errors | `SchoolsVerifyService` |
| `||` (fallback) | Provide default value if undefined | Template binding |
| `??` (nullish) | Provide default if null/undefined | Data mapping |

---

## Error Handling

### Error Flow
```
HTTP Request Fails
    ↓
catchError() catches error
    ↓
Error handler in component
    ↓
Set errorMessage = "Failed to load dashboard data..."
    ↓
Set isLoading = false
    ↓
Template renders error message
    ↓
User sees friendly error message
```

### Possible Errors
1. **401 Unauthorized**: User not authenticated (JWT token missing/expired)
2. **403 Forbidden**: User lacks required role (must be ADMIN, INV, or SPVS)
3. **500 Internal Server Error**: Backend error (database connection, etc.)
4. **Network Error**: Connection failed or timeout

---

## Change Detection

### Why Use `ChangeDetectorRef`?

```typescript
this.cd.markForCheck();  // Manually notify Angular to check for changes
```

**Reason**: After async operation (HTTP request), Angular's automatic change detection might not trigger immediately. Explicit `markForCheck()` ensures UI updates after data arrives.

### Alternative Approaches
- Use `async` pipe (not used here)
- Use `OnPush` change detection strategy (not used here)

---

## Performance Considerations

### Optimizations Implemented
1. **Single API Call**: Dashboard loads all data in one request (not multiple)
2. **Type Safety**: TypeScript prevents runtime errors
3. **Null Safety**: `|| 0` and `?? 0` prevent undefined in UI
4. **SSR Compatible**: Checks `isPlatformBrowser()` for server-side rendering

### Future Optimizations
1. **Caching**: Cache response for 5 minutes to reduce API calls
2. **Pagination**: If charts grow large, paginate data
3. **Virtual Scrolling**: If many items in dropdown lists

---

## Monorepo Synchronization

### Per Copilot Instructions
This change is **frontend-only** and does **not require**:
- ❌ Backend DTO changes (already correct)
- ❌ Flutter app changes (no dashboard there yet)
- ❌ Backend endpoint changes (already exists)

### If Flutter Dashboard Is Added
The Flutter app should:
1. Create `lib/model/dashboard_statistics.dart` model
2. Add `static Future<DashboardStatistics> getDashboardStatistics()` to `SchoolsVerifyService`
3. Parse JSON response to Dart model
4. Display statistics and charts in Flutter widgets

---

## Testing Checklist

### Unit Testing (Future)
```typescript
// Test component initialization
fit('should load statistics on init', (done) => {
    component.ngOnInit();
    expect(component.isLoading).toBe(true);
    fixture.detect Changes();
    // wait for async...
});

// Test error handling
it('should display error message on API failure', () => {
    // Mock service to return error
    // Check errorMessage is set
    // Check error UI is displayed
});
```

### Integration Testing
```
1. Start backend service
2. Run: ng serve
3. Login as admin/investigator/supervisor
4. Navigate to dashboard
5. Verify all statistics display
6. Verify charts render
7. Check console for errors
8. Test error state (simulate offline)
```

### Manual Testing Checklist
- [ ] Dashboard loads without console errors
- [ ] Loading skeleton appears briefly
- [ ] All 7 statistics display (schools, learners, educators, open schools, incidents, reported schools, tasks)
- [ ] 3 charts display (incidents, schools, tasks)
- [ ] Charts have unique data (not all the same)
- [ ] Works on mobile (responsive)
- [ ] Works on tablet (responsive)
- [ ] Works on desktop (responsive)
- [ ] Error message displays if API fails
- [ ] Reload page doesn't break anything

---

## Debugging Tips

### Check Component Properties
```typescript
// In browser console:
ng.probe(document.querySelector('app-dashboarddemo')).componentInstance.dashboardStats
```

### Check HTTP Request
```
Chrome DevTools → Network tab → Filter "get_dashboard_statistics"
View request headers, response body
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Data not displaying | Check component.isLoading is false, data is not undefined |
| Charts not rendering | Verify incidentsChartData has labels and data arrays |
| 401 error | Check JWT token in sessionStorage, refresh login |
| 403 error | Check user role has ADMIN, INV, or SPVS permission |
| Network error | Check backend is running, API endpoint exists |

---

## Related Files

| File | Purpose |
|------|---------|
| `dashboarddemo.component.ts` | Component logic |
| `dashboard.component.html` | Template/UI |
| `dashboard-stats.ts` | DashboardStatistics model |
| `dashboard-chart-data.ts` | DashboardChartData model |
| `schools-verify.service.ts` | API service |
| `SchoolsVerifyController.java` | Backend endpoint |
| `SchoolVerifyService.java` | Backend business logic |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Apr 9, 2026 | Refactored hardcoded dashboard to dynamic backend-driven implementation |

---

## Future Enhancements

### Phase 2 (Planned)
1. Auto-refresh dashboard every 30 seconds
2. Real-time WebSocket updates instead of polling
3. Export dashboard to PDF
4. Email dashboard report

### Phase 3 (Planned)
1. Date range filtering
2. Drill-down into statistics (click total to see list)
3. Comparison with previous month/year
4. Trend charts

### Phase 4 (Planned)
1. Flutter dashboard implementation
2. Mobile app statistics
3. Unified backend dashboard API

---

## Contact & Maintenance

- **Last Updated**: April 9, 2026
- **Maintained By**: GitHub Copilot / Development Team
- **Questions**: See project README or contact admin



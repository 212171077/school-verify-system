import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { DashboardDemoComponent } from './demo/view/dashboarddemo.component';
import { FormLayoutDemoComponent } from './demo/view/formlayoutdemo.component';
import { FloatLabelDemoComponent } from './demo/view/floatlabeldemo.component';
import { InvalidStateDemoComponent } from './demo/view/invalidstatedemo.component';
import { PanelsDemoComponent } from './demo/view/panelsdemo.component';
import { OverlaysDemoComponent } from './demo/view/overlaysdemo.component';
import { MediaDemoComponent } from './demo/view/mediademo.component';
import { MessagesDemoComponent } from './demo/view/messagesdemo.component';
import { MiscDemoComponent } from './demo/view/miscdemo.component';
import { EmptyDemoComponent } from './demo/view/emptydemo.component';
import { ChartsDemoComponent } from './demo/view/chartsdemo.component';
import { FileDemoComponent } from './demo/view/filedemo.component';
import { DocumentationComponent } from './demo/view/documentation.component';
import { AppMainComponent } from './app.main.component';
import { AppNotfoundComponent } from './pages/app.notfound.component';
import { AppErrorComponent } from './pages/app.error.component';
import { AppAccessdeniedComponent } from './pages/app.accessdenied.component';
import { AppLoginComponent } from './pages/app.login.component';
import { InputDemoComponent } from './demo/view/inputdemo.component';
import { ButtonDemoComponent } from './demo/view/buttondemo.component';
import { TableDemoComponent } from './demo/view/tabledemo.component';
import { ListDemoComponent } from './demo/view/listdemo.component';
import { TreeDemoComponent } from './demo/view/treedemo.component';
import { IconsComponent } from './utilities/icons.component';
import { AppCrudComponent } from './pages/app.crud.component';
import { AppCalendarComponent } from './pages/app.calendar.component';
import { AppTimelineDemoComponent } from './pages/app.timelinedemo.component';
import { AppInvoiceComponent } from './pages/app.invoice.component';
import { AppHelpComponent } from './pages/app.help.component';
import { BlocksComponent } from './blocks/blocks/blocks.component';
import { HomeComponent } from 'src/assets/pages/home.component';
import { AddSchoolComponent } from './pages/add-school/add-school.component';
import { SchoolApprovalComponent } from './pages/school-approval/school-approval.component';
import { TitleComponent } from './pages/lookups/title/title.component';
import { GenderComponent } from './pages/lookups/gender/gender.component';
import { AddrInitComponent } from './pages/lookups/addr-init/addr-init.component';
import { AddresseeComponent } from './pages/lookups/addressee/addressee.component';
import { ExamCentreComponent } from './pages/lookups/exam-centre/exam-centre.component';
import { CircuitComponent } from './pages/lookups/circuit/circuit.component';
import { OwnerLandComponent } from './pages/lookups/owner-land/owner-land.component';
import { OwnerBuildingComponent } from './pages/lookups/owner-building/owner-building.component';
import { WardComponent } from './pages/lookups/ward/ward.component';
import { TownshipVillageComponent } from './pages/lookups/township-village/township-village.component';
import { TownCityComponent } from './pages/lookups/town-city/town-city.component';
import { SubPlaceComponent } from './pages/lookups/sub-place/sub-place.component';
import { DeptMunNameComponent } from './pages/lookups/dept-mun-name/dept-mun-name.component';
import { LocalMunNameComponent } from './pages/lookups/local-mun-name/local-mun-name.component';
import { RegionComponent } from './pages/lookups/region/region.component';
import { DistrictComponent } from './pages/lookups/district/district.component';
import { ProvinceComponent } from './pages/lookups/province/province.component';
import { AppConfigComponent } from './app.config.component';
import { ExDeptComponent } from './pages/lookups/ex-dept/ex-dept.component';
import { PhasePedComponent } from './pages/lookups/phase-ped/phase-ped.component';
import { SpecialisationComponent } from './pages/lookups/specialisation/specialisation.component';
import { SuburbComponent } from './pages/lookups/suburb/suburb.component';
import { TypeDoeComponent } from './pages/lookups/type-doe/type-doe.component';
import { SectorComponent } from './pages/lookups/sector/sector.component';
import { ConfigsComponent } from './pages/lookups/configs/configs.component';
import { RejectReasonComponent } from './pages/lookups/reject-reason/reject-reason.component';
import { MyProfileComponent } from './pages/my-profile/my-profile.component';
import { MyReportedSchoolsComponent } from './pages/my-reported-schools/my-reported-schools.component';
import { UserManagementComponent } from './pages/user-management/user-management.component';
import { AllSchoolsComponent } from './pages/all-schools/all-schools.component';
import { AllReportedSchoolsComponent } from './pages/all-reported-schools/all-reported-schools.component';
import { AllIncidentsComponent } from './pages/all-incidents/all-incidents.component';
import { MyIncidentsComponent } from './pages/my-incidents/my-incidents.component';
import { IncidentsViewComponent } from './pages/incidents-view/incidents-view.component';
import { ReportedSchoolsViewComponent } from './pages/reported-schools-view/reported-schools-view.component';
import { TopAchieversComponent } from './pages/top-achievers/top-achievers.component';

@NgModule({
    imports: [
        RouterModule.forRoot([
            { path: '', component: HomeComponent },
            { path: 'top-achievers', component: TopAchieversComponent },
            {
                path: 'dashboard', component: AppMainComponent,

                children: [
                    { path: 'pages/add-school', component: AddSchoolComponent },
                    { path: 'pages/school-approval', component: SchoolApprovalComponent },
                    { path: 'pages/my-profile', component: MyProfileComponent },
                    { path: 'pages/my-reported-schools', component: MyReportedSchoolsComponent },
                    { path: 'pages/user-management', component: UserManagementComponent },
                    { path: 'pages/all-schools', component: AllSchoolsComponent },
                    { path: 'pages/all-reported-schools', component: AllReportedSchoolsComponent },
                    { path: 'pages/all-reported-incidents', component: AllIncidentsComponent },
                    { path: 'pages/my-incidents', component: MyIncidentsComponent },

                    { path: 'pages/incidents-view', component: IncidentsViewComponent },
                    { path: 'pages/reported-schools-view', component: ReportedSchoolsViewComponent },

                    { path: 'pages/lookups/province', component: ProvinceComponent },
                    { path: 'pages/lookups/district', component: DistrictComponent },
                    { path: 'pages/lookups/region', component: RegionComponent },
                    { path: 'pages/lookups/local-mun-name', component: LocalMunNameComponent },
                    { path: 'pages/lookups/dept-mun-name', component: DeptMunNameComponent },
                    { path: 'pages/lookups/sub-place', component: SubPlaceComponent },
                    { path: 'pages/lookups/town-city', component: TownCityComponent },
                    { path: 'pages/lookups/township-village', component: TownshipVillageComponent },
                    { path: 'pages/lookups/ward', component: WardComponent },
                    { path: 'pages/lookups/owner-building', component: OwnerBuildingComponent },
                    { path: 'pages/lookups/owner-land', component: OwnerLandComponent },
                    { path: 'pages/lookups/circuit', component: CircuitComponent },
                    { path: 'pages/lookups/exam-centre', component: ExamCentreComponent },
                    { path: 'pages/lookups/addressee', component: AddresseeComponent },
                    { path: 'pages/lookups/addr-init', component: AddrInitComponent },
                    { path: 'pages/lookups/gender', component: GenderComponent },
                    { path: 'pages/lookups/title', component: TitleComponent },
                    { path: 'pages/lookups/configs', component: ConfigsComponent },
                    { path: 'pages/lookups/ex-dept', component: ExDeptComponent },
                    { path: 'pages/lookups/phase-ped', component: PhasePedComponent },
                    { path: 'pages/lookups/specialisation', component: SpecialisationComponent },
                    { path: 'pages/lookups/suburb', component: SuburbComponent },
                    { path: 'pages/lookups/type-doe', component: TypeDoeComponent },
                    { path: 'pages/lookups/sector', component: SectorComponent },
                    { path: 'pages/lookups/reject-reason', component: RejectReasonComponent },



                    { path: '', component: DashboardDemoComponent },
                    { path: 'uikit/formlayout', component: FormLayoutDemoComponent },
                    { path: 'uikit/floatlabel', component: FloatLabelDemoComponent },
                    { path: 'uikit/invalidstate', component: InvalidStateDemoComponent },
                    { path: 'uikit/input', component: InputDemoComponent },
                    { path: 'uikit/button', component: ButtonDemoComponent },
                    { path: 'uikit/table', component: TableDemoComponent },
                    { path: 'uikit/list', component: ListDemoComponent },
                    { path: 'uikit/tree', component: TreeDemoComponent },
                    { path: 'uikit/panel', component: PanelsDemoComponent },
                    { path: 'uikit/overlay', component: OverlaysDemoComponent },
                    { path: 'uikit/menu', loadChildren: () => import('./demo/view/menus/menus.module').then(m => m.MenusModule) },
                    { path: 'uikit/media', component: MediaDemoComponent },
                    { path: 'uikit/message', component: MessagesDemoComponent },
                    { path: 'uikit/misc', component: MiscDemoComponent },
                    { path: 'uikit/charts', component: ChartsDemoComponent },
                    { path: 'uikit/file', component: FileDemoComponent },
                    { path: 'utilities/icons', component: IconsComponent },
                    { path: 'pages/crud', component: AppCrudComponent },
                    { path: 'pages/calendar', component: AppCalendarComponent },
                    { path: 'pages/timeline', component: AppTimelineDemoComponent },
                    { path: 'pages/invoice', component: AppInvoiceComponent },
                    { path: 'pages/help', component: AppHelpComponent },
                    { path: 'pages/empty', component: EmptyDemoComponent },
                    { path: 'documentation', component: DocumentationComponent },
                    { path: 'blocks', component: BlocksComponent },
                ]
            },
            { path: 'error', component: AppErrorComponent },
            { path: 'access', component: AppAccessdeniedComponent },
            { path: 'notfound', component: AppNotfoundComponent },
            { path: 'login', component: AppLoginComponent },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}

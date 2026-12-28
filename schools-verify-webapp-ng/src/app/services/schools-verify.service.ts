/// <amd-module name="schools-verify-service" />
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, Subject, throwError, timer } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { InstitutionDetails } from '../model/institution-details';
import { ReportedInstitution } from '../model/reported-institution';
import { WelcomeData } from '../model/welcome-data';
import { DashboardStatistics } from '../model';

export interface DropDown {
  id: number;
  option: string;
  selected: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SchoolsVerifyService {


  /*private hostName = 'http://154.0.166.216:8084/api/schools-verify';
  private authHostName = 'http://154.0.166.216:8084/api/auth';*/

  /*private hostName = 'http://localhost:8084/api/schools-verify';
  private authHostName = 'http://localhost:8084/api/auth';
  private userHostName = 'http://localhost:8084/api/user';*/

  /*  private hostName = 'https://tertiaryverify.dedicated.co.za:8084/api/schools-verify';
  private authHostName = 'https://tertiaryverify.dedicated.co.za:8084/api/auth';
  private userHostName = 'https://tertiaryverify.dedicated.co.za:8084/api/user';
  */

  // API calls use relative URLs — Nginx proxies /api/* to Spring Boot inside the same container
  private hostName = '/api/schools-verify';
  private authHostName = '/api/auth';
  private userHostName = '/api/user';

  private tasksPollInterval = 5000; //5 Seconds

  constructor(private http: HttpClient) { }

  private userUpdatedSource = new Subject<void>();
  userUpdated$ = this.userUpdatedSource.asObservable();

 
  notifyUserUpdated() {
    this.userUpdatedSource.next();
  }

  fetchAccreditedInstitutions(): Observable<InstitutionDetails[]> {
    return this.http.get<InstitutionDetails[]>(`${this.hostName}/find_accredited_institutions`).pipe(
      map((data: any) => data.map((inst: any) => this.mapInstitution(inst))),
      catchError(this.handleError)
    );
  }

  findAllInstitutions(): Observable<InstitutionDetails[]> {
    return this.http.get<InstitutionDetails[]>(`${this.hostName}/find_all_institutions`).pipe(
      map((data: any) => data.map((inst: any) => this.mapInstitution(inst))),
      catchError(this.handleError)
    );
  }

  sendContactUsMessage(name: string, email: string, phone: string, message: string): Observable<boolean> {
    const url = `${this.hostName}/contact_us`;
    const data = { cellNumber: phone, email: email, fullName: name, message: message };
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(url, data, { headers }).pipe(
      map(() => true),
      catchError(() => throwError('Failed to send message'))
    );
  }

  findReportedInstitution(refNumber: string): Observable<ReportedInstitution> {
    return this.http.get<ReportedInstitution>(`${this.hostName}/find_reported_institution/${refNumber}`).pipe(
      map((data: any) => this.mapReportedInstitution(data)),
      catchError(this.handleError)
    );
  }

  reportBogusInstitution(data: any): Observable<boolean> {
    const url = `${this.hostName}/report_bogus_institution`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(url, data, { headers }).pipe(
      map(() => true),
      catchError(() => throwError('Failed to report institution'))
    );
  }

  saveStatistic(title: string, description: string, sessionId: string): void {
    const url = `${this.hostName}/save_statistic`;
    const data = { title: title, echoRef: sessionId, description: description, channel: 'MOBILE APP' };
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    this.http.post(url, data, { headers }).subscribe(
      () => console.log('Statistic saved successfully.'),
      error => console.error('Failed to save statistic:', error)
    );
  }

  getWelcomeData(): Observable<WelcomeData> {
    return this.http.get<WelcomeData>(`${this.hostName}/get_welcome_data`).pipe(
      map((data: any) => ({ success: true, dataPrivacyUrl: data.dataPrivacyUrl, errorMessage: '' })),
      catchError(error => throwError({ success: false, dataPrivacyUrl: '', errorMessage: error.message }))
    );
  }

  authenticateUser(data: any): Observable<any> {
    const url = `${this.authHostName}/login`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(url, data, { headers }).pipe(
      map(response => response),
      catchError(error => throwError('Failed to authenticate user'))
    );
  }

  changePassword(data: any): Observable<any> {
    const url = `${this.userHostName}/change_password`;
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.post(url, data, { headers }).pipe(
      map(response => response),
      catchError(error => throwError('Failed to change password'))
    );
  }

  forgotPassword(data: any): Observable<any> {
    const url = `${this.authHostName}/forgot_password`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post(url, data, { headers }).pipe(
      map(response => response),
      catchError(error => throwError('Failed to reset password'))
    );
  }


  getDropDownOptions(description: string, selectedValue?: string): Observable<DropDown[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.getToken(),
    });

    let params = new HttpParams().set('description', description);
    if (selectedValue) {
      params = params.set('selectedValue', selectedValue);
    }

    return this.http.get<DropDown[]>(`${this.hostName}/get_drop_down_options`, { headers, params });
  }

  registerSchool(data: any): Observable<boolean> {

    const requestBody = {
      id: data.id,
      creatorUserID: this.getUserId(),
      officialInstitutionName: data.officialInstitutionName,
      natEmis: data.natEmis,
      dataYear: data.dataYear,
      instStatus: data.instStatus,
      sector: data.sector,
      typeDoE: data.typeDoE,
      phasePED: data.phasePED,
      specialisation: data.specialisation,
      registrationDate: data.registrationDate,
      paypointNo: data.paypointNo,
      componentNo: data.componentNo,
      examNo: data.examNo,
      ownerLand: data.ownerLand,
      ownerBuilding: data.ownerBuilding,
      exDept: data.exDept,
      examCentre: data.examCentre,
      province: data.province,
      deptMunName: data.deptMunName,
      localMunName: data.localMunName,
      ward: data.ward,
      subPlace: data.subPlace,
      region: data.region,
      district: data.district,
      circuit: data.circuit,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      addressLine3: data?.addressLine3,
      postCode: data.postCode,
      addressLine4: data.addressLine4,
      addrInit: data.addrInit,
      addressee: data.addressee,
      townshipVillage: data.townshipVillage,
      townCity: data.townCity,
      postAddress: data.postAddress,
      section: data.section,
      noFeeSchool: data.noFeeSchool,
      sectionFunction: data.sectionFunction,
      quantile: data.quantile,
      nodalArea: data.nodalArea,
      allocation: data.allocation,
      telNum: data.telNum,
      learners: data.learners,
      educators: data.educators,
      demarcationFrom: data.demarcationFrom,
      demarcationTo: data.demarcationTo,
      oldNatEmis: data?.oldNatEmis,
      newNatEmis: data?.newNatEmis,
      urbanRuralEnum: data.urbanRuralEnum,
    };

    const url = `${this.hostName}/register_school`;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.getToken(),
    });

    return this.http.post(url, requestBody, { headers }).pipe(
      map(() => true),
      catchError(error => throwError(() => error))
    );
  }

  startPollingTasks(): Observable<any> {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return timer(0, this.tasksPollInterval).pipe(
      switchMap(() =>
        this.http.get(
          this.hostName + "/find_tasks_by_user_id/" + this.getUserId(),
          { headers }
        )
      )
    );
  }

  schoolsVerifyGenericGet(serviceName: string) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.get(this.hostName + serviceName, {
      headers,
    });
  }

  userGenericGet(serviceName: string) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.get(this.userHostName + serviceName, {
      headers,
    });
  }

  userGenericPost(serviceName: string, requestBody: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });

    return this.http.post(this.userHostName + serviceName, requestBody, {
      headers,
    });
  }

  getSchoolEditor(id: number): Observable<Record<string, string | number | null>> {
    const headers = new HttpHeaders({ Authorization: 'Bearer ' + this.getToken() });
    return this.http.get<Record<string, string | number | null>>(`${this.hostName}/school_editor/${id}`, { headers });
  }

  editSchool(id: number, changes: Record<string, string | number | null>): Observable<unknown> {
    const headers = new HttpHeaders({ Authorization: 'Bearer ' + this.getToken() });
    return this.http.patch(`${this.hostName}/school_editor/${id}`, changes, { headers });
  }

  schoolsVerifyGenericDelete(serviceName: string) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });

    return this.http.delete(this.hostName + serviceName, {
      headers,
    });
  }

  schoolsVerifyGenericPost(serviceName: string, requestBody: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });

    return this.http.post(this.hostName + serviceName, requestBody, {
      headers,
    });
  }

  getLookupData(entity: string) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.get(`${this.hostName}/get_lookup_data/${entity}`, {
      headers,
    });
  }

  deleteLookupData(entity: string, id: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });

    return this.http.delete(`${this.hostName}/delete_lookup_data/${entity}/${id}`, {
      headers,
    });
  }

  deleteUserData(id: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });

    return this.http.delete(`${this.userHostName}/delete_user_by_id/${id}`, {
      headers,
    });
  }

  saveUserData(updateRequest: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.post(`${this.userHostName}/register_user`, updateRequest, {
      headers,
    });
  }

  updateUserData(updateRequest: any) {
    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.post(`${this.userHostName}/update_user_details`, updateRequest, {
      headers,
    });
  }

  saveLookupData(updateRequest: any, entity: string) {
    let request = {
      entityName: entity,
      data: updateRequest,
    };

    const headers = new HttpHeaders({
      "Content-Type": "application/json",
      Authorization: "Bearer " + this.getToken(),
    });
    return this.http.post(`${this.hostName}/save_lookup_data`, request, {
      headers,
    });
  }



  private mapInstitution(inst: any): InstitutionDetails {
    return {
      id: inst.id,
      approvalStatus: inst.approvalStatus,
      name: inst.name,
      dataYear: inst.dataYear,
      natEmis: inst.natEmis,
      instStatus: inst.instStatus,
      province: inst.province,
      sector: inst.sector,
      typeDoE: inst.typeDoE,
      phasePED: inst.phasePED,
      specialisation: inst.specialisation,
      ownerLand: inst.ownerLand,
      ownerBuilding: inst.ownerBuilding,
      exDept: inst.exDept,
      paypointNo: inst.paypointNo,
      componentNo: inst.componentNo,
      examNo: inst.examNo,
      examCentre: inst.examCentre,
      address: inst.address,
      gisLongitude: inst.gisLongitude,
      gisLatitude: inst.gisLatitude,
      postAddress: inst.postAddress,
      deptMunName: inst.deptMunName,
      localMunName: inst.localMunName,
      ward: inst.ward,
      subPlace: inst.subPlace,
      region: inst.region,
      district: inst.district,
      circuit: inst.circuit,
      addrInit: inst.addrInit,
      addreessee: inst.addreessee,
      townshipVillage: inst.townshipVillage,
      townCity: inst.townCity,
      telNum: inst.telNum,
      section: inst.section,
      sectionFunction: inst.sectionFunction,
      quantile: inst.quantile,
      nodalArea: inst.nodalArea,
      registrationDate: inst.registrationDate,
      noFeeSchool: inst.noFeeSchool,
      allocation: inst.allocation,
      demarcationFrom: inst.demarcationFrom,
      demarcationTo: inst.demarcationTo,
      oldNatEmis: inst.oldNatEmis,
      newNatEmis: inst.newNatEmis,
      urbanRural: inst.urbanRural,
      learnersAndEducators: inst.learnersAndEducators,
      statusDescription: inst.statusDescription,
      image: inst.image
    };
  }

  private mapReportedInstitution(data: any): ReportedInstitution {
    if (data.success) {
      return {
        success: true,
        id: data.id,
        createDate: data.createDate,
        lastUpdateDate: data.lastUpdateDate,
        institutionName: data.institutionName,
        knownAs: data.knownAs,
        refNumber: data.refNumber,
        investigatorFeedback: data.investigatorFeedback,
        status: data.status,
        additionalInfo: data.additionalInfo,
        errorMessage: ''
      };
    } else {
      return {
        success: false,
        id: 0,
        createDate: '',
        lastUpdateDate: '',
        institutionName: '',
        knownAs: '',
        refNumber: '',
        investigatorFeedback: '',
        status: '',
        additionalInfo: '',
        errorMessage: data.errorMessage
      };
    }
  }

  private handleError(error: any): Observable<never> {
    console.error('An error occurred:', error);
    return throwError('Something bad happened; please try again later.');
  }

  public getToken(): string {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found.');
    }
    return token;
  }

  public getUserId(): string {
    const id = sessionStorage.getItem('userId');
    if (!id) {
      throw new Error('No user ID found.');
    }
    return id;
  }

  public logOut(): void {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('user');
  }

  getDashboardStatistics(): Observable<DashboardStatistics> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.getToken(),
    });
    return this.http.get<DashboardStatistics>(`${this.hostName}/get_dashboard_statistics`, { headers })
      .pipe(
        map((data: any) => this.mapDashboardStatistics(data)),
        catchError(this.handleError)
      );
  }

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
}


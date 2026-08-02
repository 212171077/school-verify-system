import 'dart:io';
import 'package:flutter/material.dart';
import 'package:schools_verify/pages/institution_details_page.dart';
import 'package:schools_verify/pages/check_status_page.dart';
import 'package:schools_verify/pages/contact_page.dart';
import 'package:schools_verify/pages/home_page.dart';
import 'package:schools_verify/pages/report_incident_page.dart';
import 'package:schools_verify/pages/report_institution_page.dart';
import 'package:schools_verify/pages/search_institution.dart';
import 'package:schools_verify/pages/top_achievers_page.dart';
import 'package:schools_verify/pages/welcome.dart';
import 'package:provider/provider.dart';
import 'service/session_provider.dart';
import 'theme/app_theme.dart';

class MyHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) {
    return super.createHttpClient(context)
      ..badCertificateCallback =
          (X509Certificate cert, String host, int port) => true;
  }
}

void main() {
  HttpOverrides.global = MyHttpOverrides();

  runApp(
    ChangeNotifierProvider(
      create: (context) => SessionProvider(),
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title:        'Schools Verify',
      debugShowCheckedModeBanner: false,
      initialRoute: '/',
      theme:        AppTheme.light,
      darkTheme:    AppTheme.dark,
      themeMode:    ThemeMode.system,
      routes: {
        '/':                   (context) => const Welcome(),
        'search_institution':  (context) => const SearchInstitution(),
        'institution_details': (context) => const InstitutionDetailsPage(),
        'home':                (context) => const HomePage(),
        'top_achievers':       (context) => const TopAchieversPage(),
        'contact_us':          (context) => const ContactPage(),
        'check_status':        (context) => const CheckStatusPage(),
        'report_institution':  (context) => const ReportInstitutionPage(),
        'report_incident':     (context) => const ReportIncidentPage(),
      },
    );
  }
}

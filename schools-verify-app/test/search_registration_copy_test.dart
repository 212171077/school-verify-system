import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/search_institution.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/theme/app_theme.dart';

void main() {
  testWidgets('Gauteng registered directory describes name search', (
    tester,
  ) async {
    final originalHost = SchoolsVerifyService.hostName;
    SchoolsVerifyService.hostName = 'https://school-search.test.invalid';
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(412, 915);
    addTearDown(() {
      SchoolsVerifyService.hostName = originalHost;
      tester.view.resetDevicePixelRatio();
      tester.view.resetPhysicalSize();
    });

    final schools = [
      {
        'id': 1,
        'name': 'Example Primary School',
        'province': 'Gauteng',
        'townshipVillage': 'Example Township',
        'address': '10 Example Road',
        'addreessee': '',
        'image': 'assets/images/institution.png',
      },
      {
        'id': 2,
        'name': 'Another High School',
        'province': 'Gauteng',
        'townshipVillage': 'Another Township',
        'addreessee': '',
        'image': 'assets/images/institution.png',
      },
    ];

    await http.runWithClient(
      () async {
        await tester.pumpWidget(
          ChangeNotifierProvider(
            create: (_) => SessionProvider(),
            child: MaterialApp(
              theme: AppTheme.light,
              home: const SearchInstitution(),
            ),
          ),
        );
        await tester.pumpAndSettle();

        expect(find.text('Registered Schools'), findsOneWidget);
        expect(find.text('Schools registered in Gauteng'), findsOneWidget);
        expect(find.text('Search by school name…'), findsOneWidget);
        expect(find.text('Example Primary School'), findsOneWidget);
        expect(find.text('Another High School'), findsOneWidget);

        await tester.tap(find.byIcon(Icons.info_outline_rounded).first);
        await tester.pumpAndSettle();
        expect(find.text('Search Information'), findsOneWidget);
        expect(
          find.text(
            'Search by school name. Simply type your query in the search bar to filter results.',
          ),
          findsOneWidget,
        );
        await tester.tap(find.text('GOT IT'));
        await tester.pumpAndSettle();

        await tester.enterText(find.byType(TextField), 'Example Primary');
        await tester.pumpAndSettle();
        expect(find.text('1 result'), findsOneWidget);
        expect(find.text('Example Primary School'), findsOneWidget);
        expect(find.text('Another High School'), findsNothing);
        await tester.tap(find.text('Example Primary School'));
        await tester.pumpAndSettle();
        expect(find.text('10 Example Road'), findsOneWidget);
        expect(tester.takeException(), isNull);
      },
      () => MockClient((request) async {
        expect(request.url.host, 'school-search.test.invalid');
        switch (request.url.path) {
          case '/find_accredited_institutions':
            return http.Response(jsonEncode(schools), 200);
          case '/save_statistic':
            return http.Response('{"success":true}', 200);
          default:
            throw StateError('Unexpected request: ${request.url}');
        }
      }),
    );
  });
}

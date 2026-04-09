import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/common.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';

import '../icon/home_icon.dart';
import '../model/home_option.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  _HomePageState createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    List<HomeOption> homeOptions = [
      HomeOption("Search School", Icons.account_balance_rounded, "search_institution"),
      HomeOption("Report School", Icons.report_rounded, "report_institution"),
      HomeOption("Contact us", Icons.message_rounded, "contact_us"),
      HomeOption("Check Status", Icons.checklist_rtl_rounded, "check_status"),
      HomeOption("School Safety", Icons.report_problem_rounded, "report_incident"),
    ];

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: Common.buildHomeAppBar(context),
      body: Column(
        children: [
          Common.buildHomeCard(
            "How can we help?",
            "Select an option from below",
            "assets/images/welcome.jpg"
          ),
          Expanded(
            child: GridView.count(
              crossAxisCount: 3,
              children: List.generate(homeOptions.length, (index) {
                HomeOption option = homeOptions[index];
                return InkWell(
                  onTap: () {
                    SchoolsVerifyService.saveStatistic(
                      title: option.title,
                      description: '${option.title} Clicked',
                      sessionId: sessionProvider.sessionId,
                    );
                    Navigator.pushNamed(context, option.route);
                  },
                  child: Card(
                    elevation: 5,
                    margin: const EdgeInsets.all(5), // Reduced margin for smaller cards
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8), // Reduced padding for smaller icons
                          child: HomeIcon(
                            size: 45, // Reduced icon size
                            color: Common.primaryColor,
                            label: option.title,
                            icon: option.icon,
                          ),
                        )
                      ],
                    ),
                  ),
                );
              }),
            ),
          ),
        ],
      ),
      bottomNavigationBar: Common.buildFooter,
    );
  }
}

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/model/welcome_data.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import 'package:url_launcher/url_launcher_string.dart';

import 'common.dart';

class Welcome extends StatefulWidget {
  const Welcome({super.key});

  @override
  _WelcomeState createState() => _WelcomeState();
}

class _WelcomeState extends State<Welcome> {
  late Future<WelcomeData> _welcomeData;

  @override
  void initState() {
    super.initState();
    _welcomeData = SchoolsVerifyService.getWelcomeData();
  }

  // Function to launch the URL
  Future<void> launchURL(String url) async {
    try {
      if (await canLaunchUrlString(url)) {
        await launchUrlString(url);
      } else {
        throw 'Could not launch $url';
      }
    } catch (e) {
      print('Error launching URL: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);

    return Scaffold(
      backgroundColor: Common.primaryColor,
      appBar: Common.buildWelcomeAppBar(context),
      body: Stack(
        children: [
          Positioned.fill(
            child: ClipPath(
              clipper: SShapeClipper(),
              child: Container(
                color: Colors.blue[300], // Adjust the background color here
              ),
            ),
          ),
          Column(
            children: [
              const Expanded(
                child: Center(
                  child: SingleChildScrollView(
                    child: Center(
                      child: Padding(
                        padding: EdgeInsets.all(8.0),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              "Welcome!",
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 35,
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                                fontFamily: "DefaultFont",
                              ),
                            ),
                            SizedBox(
                              height: 15,
                            ),
                            Text(
                              "Schools Verify App assists with the "
                              "verification of schools",
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                                fontFamily: "DefaultFont",
                              ),
                            ),
                            SizedBox(
                              height: 15,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              ElevatedButton(
                style: Common.getButtonStyle(),
                onPressed: () {
                  SchoolsVerifyService.saveStatistic(
                    title: 'Welcome',
                    description: 'Get started button Clicked',
                    sessionId: sessionProvider.sessionId,
                  );

                  Navigator.pushNamed(context, "home");
                },
                child: Text(
                  "GET STARTED",
                  style: Common.getButtonTextStyle(),
                ),
              ),
              const SizedBox(
                height: 5,
              ),
              FutureBuilder<WelcomeData>(
                future: _welcomeData,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Text(
                      'LOADING...',
                      style: TextStyle(
                        color: Common.primaryColor,
                        fontFamily: "DefaultFont",
                        fontSize: 14,
                      ),
                      textAlign: TextAlign.center,
                    );
                  } else if (snapshot.hasError) {
                    return const Text(
                      'Error loading data privacy link',
                      style: TextStyle(
                        color: Colors.red,
                        fontFamily: "DefaultFont",
                        fontSize: 14,
                      ),
                      textAlign: TextAlign.center,
                    );
                  } else {
                    final String dataPrivacyUrl = snapshot.data!.dataPrivacyUrl;
                    return TextButton(
                      onPressed: () => launchURL(dataPrivacyUrl),
                      child: const Text(
                        "DATA PRIVACY",
                        style: TextStyle(
                          color: Common.primaryColor,
                          fontFamily: "DefaultFont",
                          fontSize: 14,
                        ),
                      ),
                    );
                  }
                },
              ),
              const SizedBox(
                height: 5,
              ),
            ],
          ),
        ],
      ),
      bottomNavigationBar: Common.buildFooter,
    );
  }
}

class SShapeClipper extends CustomClipper<Path> {
  @override
  Path getClip(Size size) {
    final path = Path();
    path.moveTo(0, size.height * 0.13);
    path.quadraticBezierTo(
        size.width * 0.25, size.height, size.width * 0.5, size.height * 0.75);
    path.quadraticBezierTo(
        size.width * 0.75, size.height * 0.5, size.width, size.height * 0.75);
    path.lineTo(size.width, size.height);
    path.lineTo(0, size.height);
    path.close();
    return path;
  }

  @override
  bool shouldReclip(CustomClipper<Path> oldClipper) {
    return false;
  }
}

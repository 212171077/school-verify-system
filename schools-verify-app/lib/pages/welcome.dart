import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/model/welcome_data.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import 'package:url_launcher/url_launcher_string.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../widgets/app_footer.dart';

class Welcome extends StatefulWidget {
  const Welcome({super.key});

  @override
  _WelcomeState createState() => _WelcomeState();
}

class _WelcomeState extends State<Welcome> with TickerProviderStateMixin {
  late Future<WelcomeData> _welcomeData;
  late AnimationController _fadeCtrl;
  late AnimationController _slideCtrl;
  late Animation<double>   _fadeAnim;
  late Animation<Offset>   _slideAnim;

  @override
  void initState() {
    super.initState();
    _welcomeData = SchoolsVerifyService.getWelcomeData();

    _fadeCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 800));
    _slideCtrl= AnimationController(vsync: this, duration: const Duration(milliseconds: 700));

    _fadeAnim = CurvedAnimation(parent: _fadeCtrl,  curve: Curves.easeIn);
    _slideAnim= Tween<Offset>(begin: const Offset(0, 0.18), end: Offset.zero)
        .animate(CurvedAnimation(parent: _slideCtrl, curve: Curves.easeOutCubic));

    Future.delayed(const Duration(milliseconds: 200), () {
      _fadeCtrl.forward();
      _slideCtrl.forward();
    });
  }

  @override
  void dispose() {
    _fadeCtrl.dispose();
    _slideCtrl.dispose();
    super.dispose();
  }

  Future<void> _launchURL(String url) async {
    try {
      if (await canLaunchUrlString(url)) {
        await launchUrlString(url);
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    final size = MediaQuery.of(context).size;

    return Scaffold(
      body: Stack(
        children: [
          // ── Full-screen gradient background ────────────────────────────
          Container(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin:  Alignment.topLeft,
                end:    Alignment.bottomRight,
                colors: [
                  AppColors.primaryDark,
                  AppColors.primary,
                  AppColors.primaryLight,
                ],
                stops: [0.0, 0.55, 1.0],
              ),
            ),
          ),

          // ── Decorative circles ─────────────────────────────────────────
          Positioned(
            top:   -80,
            right: -80,
            child: Container(
              width:  260,
              height: 260,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withOpacity(0.06),
              ),
            ),
          ),
          Positioned(
            bottom: 60,
            left:   -60,
            child: Container(
              width:  200,
              height: 200,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withOpacity(0.04),
              ),
            ),
          ),

          // ── Content ────────────────────────────────────────────────────
          SafeArea(
            child: Column(
              children: [
                Expanded(
                  child: FadeTransition(
                    opacity: _fadeAnim,
                    child: SlideTransition(
                      position: _slideAnim,
                      child: SingleChildScrollView(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpacing.xl,
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              SizedBox(height: size.height * 0.08),

                              // Logo circle
                              Container(
                                width:  100,
                                height: 100,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: Colors.white.withOpacity(0.15),
                                  border: Border.all(
                                    color: Colors.white.withOpacity(0.4),
                                    width: 2,
                                  ),
                                ),
                                child: const Icon(
                                  Icons.school_rounded,
                                  size:  54,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: AppSpacing.xl),

                              // App name
                              const Text(
                                'Schools Verify',
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontFamily:    'OpenSans',
                                  fontSize:      34,
                                  fontWeight:    FontWeight.w900,
                                  color:         Colors.white,
                                  letterSpacing: 0.5,
                                ),
                              ),
                              const SizedBox(height: AppSpacing.md),

                              // Tagline
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: AppSpacing.md,
                                  vertical:   AppSpacing.sm,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.white.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
                                ),
                                child: const Text(
                                  'Powered by the Dept. of Basic Education',
                                  style: TextStyle(
                                    fontFamily: 'OpenSans',
                                    fontSize:   11,
                                    color:      Colors.white70,
                                    letterSpacing: 0.3,
                                  ),
                                  textAlign: TextAlign.center,
                                ),
                              ),
                              SizedBox(height: size.height * 0.06),

                              // Feature pills
                              _FeaturePill(
                                icon:  Icons.verified_rounded,
                                label: 'Verify registered schools instantly',
                              ),
                              const SizedBox(height: AppSpacing.sm),
                              _FeaturePill(
                                icon:  Icons.report_gmailerrorred_rounded,
                                label: 'Report bogus schools & incidents',
                              ),
                              const SizedBox(height: AppSpacing.sm),
                              _FeaturePill(
                                icon:  Icons.track_changes_rounded,
                                label: 'Track your report status',
                              ),

                              SizedBox(height: size.height * 0.07),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),

                // ── Bottom actions ──────────────────────────────────────
                FadeTransition(
                  opacity: _fadeAnim,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(
                      AppSpacing.xl, 0, AppSpacing.xl, AppSpacing.sm,
                    ),
                    child: Column(
                      children: [
                        // Primary CTA
                        SizedBox(
                          width:  double.infinity,
                          height: 52,
                          child: ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.white,
                              foregroundColor: AppColors.primary,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                              ),
                              elevation: 4,
                              textStyle: const TextStyle(
                                fontFamily:    'OpenSans',
                                fontSize:      15,
                                fontWeight:    FontWeight.w800,
                                letterSpacing: 0.8,
                              ),
                            ),
                            onPressed: () {
                              SchoolsVerifyService.saveStatistic(
                                title:       'Welcome',
                                description: 'Get started button Clicked',
                                sessionId:   sessionProvider.sessionId,
                              );
                              Navigator.pushNamed(context, 'home');
                            },
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: const [
                                Text('GET STARTED'),
                                SizedBox(width: AppSpacing.sm),
                                Icon(Icons.arrow_forward_rounded, size: 18),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: AppSpacing.sm),

                        // Data privacy link
                        FutureBuilder<WelcomeData>(
                          future: _welcomeData,
                          builder: (context, snapshot) {
                            if (snapshot.connectionState == ConnectionState.waiting) {
                              return const SizedBox(height: 36);
                            }
                            if (snapshot.hasError || !snapshot.hasData) {
                              return const SizedBox(height: 36);
                            }
                            return TextButton(
                              onPressed: () => _launchURL(snapshot.data!.dataPrivacyUrl),
                              child: const Text(
                                'Data Privacy Policy',
                                style: TextStyle(
                                  color:         Colors.white70,
                                  fontSize:      13,
                                  fontFamily:    'OpenSans',
                                  decoration:    TextDecoration.underline,
                                  decorationColor: Colors.white54,
                                ),
                              ),
                            );
                          },
                        ),
                        const SizedBox(height: AppSpacing.sm),
                      ],
                    ),
                  ),
                ),

                const AppFooter(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _FeaturePill extends StatelessWidget {
  final IconData icon;
  final String label;
  const _FeaturePill({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical:   AppSpacing.sm + 2,
      ),
      decoration: BoxDecoration(
        color:        Colors.white.withOpacity(0.10),
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        border: Border.all(color: Colors.white.withOpacity(0.20)),
      ),
      child: Row(
        children: [
          Icon(icon, color: Colors.white, size: 20),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(
              label,
              style: const TextStyle(
                color:      Colors.white,
                fontSize:   13,
                fontFamily: 'OpenSans',
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

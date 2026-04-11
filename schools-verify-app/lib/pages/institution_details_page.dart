import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:url_launcher/url_launcher_string.dart';
import '../model/institution.dart';
import '../service/schools_verify_service.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../widgets/status_badge.dart';
import '../widgets/app_card.dart';
import '../widgets/app_footer.dart';
import 'common.dart';

class InstitutionDetailsPage extends StatefulWidget {
  const InstitutionDetailsPage({super.key});

  @override
  State<InstitutionDetailsPage> createState() => _InstitutionDetailsPageState();
}

class _InstitutionDetailsPageState extends State<InstitutionDetailsPage> {
  Institution? _institution;

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    _institution = ModalRoute.of(context)!.settings.arguments as Institution;
    final inst  = _institution!;
    final theme = Theme.of(context);

    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: CustomScrollView(
        slivers: [
          // ── Hero sliver ────────────────────────────────────────────────
          SliverToBoxAdapter(
            child: _buildHero(inst, context, sessionProvider),
          ),

          // ── School Details card ───────────────────────────────────────
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, 0,
              ),
              child: _SectionCard(
                icon:  Icons.info_outline_rounded,
                title: 'School Details',
                child: Column(
                  children: [
                    // Status row
                    Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.md,
                        vertical:   AppSpacing.sm,
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Text(
                              'Status',
                              style: theme.textTheme.bodySmall!.copyWith(
                                fontWeight: FontWeight.w600,
                                color:      theme.colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ),
                          StatusBadge(status: inst.instStatus),
                          const SizedBox(width: AppSpacing.sm),
                          GestureDetector(
                            onTap: () => _showStatusInfo(context, inst, sessionProvider),
                            child: Icon(
                              Icons.info_outline_rounded,
                              size:  18,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Divider(height: 1),
                    InfoRow(label: 'Official Name',    value: inst.name),
                    InfoRow(label: 'Province',         value: inst.province),
                    InfoRow(label: 'Sector',           value: inst.sector),
                    InfoRow(label: 'Type (DoE)',        value: inst.typeDoE),
                    InfoRow(label: 'Phase PED',         value: inst.phasePED),
                    InfoRow(label: 'Specialisation',   value: inst.specialisation),
                    InfoRow(label: 'Exam Centre',      value: inst.examCentre),
                    InfoRow(label: 'Exam Number',      value: inst.examNo),
                    InfoRow(label: 'District',         value: inst.district),
                    InfoRow(label: 'Region',           value: inst.region),
                    InfoRow(label: 'Ward Number',      value: inst.ward),
                    InfoRow(label: 'Dept Municipality',value: inst.deptMunName),
                    InfoRow(label: 'Local Municipality',value: inst.localMunName),
                    InfoRow(label: 'Township/Village', value: inst.townshipVillage),
                    InfoRow(label: 'Town/City',        value: inst.townCity),
                    InfoRow(label: 'Telephone',        value: inst.telNum),
                    InfoRow(label: 'No Fee School',    value: inst.noFeeSchool),
                    InfoRow(label: 'Urban/Rural',      value: inst.urbanRural, showDivider: false),
                  ],
                ),
              ),
            ),
          ),

          // ── Address card ────────────────────────────────────────────────
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, 0,
              ),
              child: _SectionCard(
                icon:  Icons.location_on_rounded,
                title: 'Address',
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.pin_drop_outlined,
                          size: 20, color: theme.colorScheme.onSurfaceVariant),
                      const SizedBox(width: AppSpacing.sm),
                      Expanded(
                        child: Text(
                          inst.address.isEmpty ? '—' : inst.address,
                          style: theme.textTheme.bodyMedium,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),

          // ── Apply link ──────────────────────────────────────────────────
          if (inst.showApplyLink)
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: ElevatedButton.icon(
                  onPressed: () async {
                    SchoolsVerifyService.saveStatistic(
                      title:       'School Details',
                      description: 'Apply Now Clicked: ${inst.name}',
                      sessionId:   sessionProvider.sessionId,
                    );
                    if (await canLaunchUrlString(inst.applyLink)) {
                      await launchUrlString(inst.applyLink);
                    }
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.success,
                    foregroundColor: Colors.white,
                    minimumSize:     const Size(double.infinity, 52),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                    ),
                  ),
                  icon:  const Icon(Icons.open_in_new_rounded),
                  label: const Text('APPLY NOW'),
                ),
              ),
            ),

          const SliverToBoxAdapter(child: AppFooter()),
          const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.xxl)),
        ],
      ),
    );
  }

  Widget _buildHero(
    Institution inst,
    BuildContext context,
    SessionProvider sp,
  ) {
    return Stack(
      children: [
        // Background
        Container(
          height: 160,
          width:  double.infinity,
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin:  Alignment.topLeft,
              end:    Alignment.bottomRight,
              colors: [AppColors.primaryDark, AppColors.primaryLight],
            ),
            borderRadius: BorderRadius.vertical(
              bottom: Radius.circular(AppSpacing.radiusXl),
            ),
          ),
        ),
        // School logo
        Positioned(
          bottom: AppSpacing.md,
          left:   AppSpacing.lg,
          child: Hero(
            tag: inst.id,
            child: Container(
              width:  64,
              height: 64,
              decoration: BoxDecoration(
                color:        Colors.white,
                shape:        BoxShape.circle,
                border: Border.all(color: Colors.white, width: 2),
                boxShadow: [
                  BoxShadow(
                    color:      Colors.black.withOpacity(0.15),
                    blurRadius: 8,
                  ),
                ],
              ),
              child: ClipOval(
                child: inst.image.contains('assets/images/')
                    ? Image.asset(inst.image, fit: BoxFit.cover)
                    : Image.network(
                        inst.image,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => const Icon(
                          Icons.school_rounded,
                          size:  32,
                          color: AppColors.primary,
                        ),
                      ),
              ),
            ),
          ),
        ),
        // Name
        Positioned(
          bottom: AppSpacing.md,
          left:   64 + AppSpacing.lg + AppSpacing.md,
          right:  AppSpacing.lg,
          child: Text(
            inst.name,
            style: const TextStyle(
              color:      Colors.white,
              fontSize:   16,
              fontWeight: FontWeight.w800,
              fontFamily: 'OpenSans',
            ),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  void _showStatusInfo(
    BuildContext context,
    Institution inst,
    SessionProvider sp,
  ) {
    SchoolsVerifyService.saveStatistic(
      title:       'School Details',
      description: 'Status Description Dialog, Info Clicked',
      sessionId:   sp.sessionId,
    );
    showDialog(
      context: context,
      builder: (_) => Dialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        ),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.info_outline_rounded,
                  size: 40, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: AppSpacing.md),
              Text(
                'Status: ${inst.instStatus}',
                style: Theme.of(context).textTheme.titleMedium!.copyWith(
                  color: Theme.of(context).colorScheme.primary,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AppSpacing.sm),
              Text(
                inst.statusDescription,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: AppSpacing.lg),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    SchoolsVerifyService.saveStatistic(
                      title:       'School Details',
                      description: 'Status Description Dialog, OK clicked',
                      sessionId:   sp.sessionId,
                    );
                    Navigator.pop(context);
                  },
                  child: const Text('GOT IT'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Section card with header ─────────────────────────────────────────────────
class _SectionCard extends StatelessWidget {
  final IconData icon;
  final String   title;
  final Widget   child;

  const _SectionCard({
    required this.icon,
    required this.title,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      elevation: 2,
      margin:    EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header bar
          Container(
            color: theme.colorScheme.primaryContainer,
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical:   AppSpacing.sm + 2,
            ),
            child: Row(
              children: [
                Icon(icon, size: 16, color: theme.colorScheme.primary),
                const SizedBox(width: AppSpacing.sm),
                Text(
                  title,
                  style: theme.textTheme.labelLarge!.copyWith(
                    color:         theme.colorScheme.primary,
                    letterSpacing: 0.5,
                  ),
                ),
              ],
            ),
          ),
          child,
        ],
      ),
    );
  }
}

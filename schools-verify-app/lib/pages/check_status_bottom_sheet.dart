import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/model/reported_institution.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import '../theme/app_spacing.dart';
import '../widgets/status_badge.dart';

class CheckStatusBottomSheet extends StatelessWidget {
  final ReportedInstitution reportedInstitution;

  const CheckStatusBottomSheet({super.key, required this.reportedInstitution});

  @override
  Widget build(BuildContext context) {
    final sp    = Provider.of<SessionProvider>(context, listen: false);
    final ri    = reportedInstitution;
    final theme = Theme.of(context);

    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg, AppSpacing.sm, AppSpacing.lg, AppSpacing.lg,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Heading ──────────────────────────────────────────────
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(AppSpacing.sm),
                  decoration: BoxDecoration(
                    color:        theme.colorScheme.primaryContainer,
                    borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                  ),
                  child: Icon(
                    Icons.track_changes_rounded,
                    size:  22,
                    color: theme.colorScheme.primary,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Text(
                  'Report Status',
                  style: theme.textTheme.titleLarge!.copyWith(
                    color: theme.colorScheme.primary,
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.lg),

            // ── Details card ─────────────────────────────────────────
            Card(
              elevation: 0,
              color:     theme.colorScheme.surfaceContainerHighest,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
              ),
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.md),
                child: Column(
                  children: [
                    _StatusRow(
                      icon:  Icons.verified_user_rounded,
                      label: 'Status',
                      child: StatusBadge(status: ri.status),
                    ),
                    const Divider(height: AppSpacing.lg),
                    _StatusRow(
                      icon:  Icons.account_balance_rounded,
                      label: 'School Name',
                      value: ri.knownAs.isNotEmpty
                          ? '${ri.institutionName} (${ri.knownAs})'
                          : ri.institutionName,
                    ),
                    const Divider(height: AppSpacing.lg),
                    _StatusRow(
                      icon:  Icons.confirmation_number_rounded,
                      label: 'Reference #',
                      value: ri.refNumber,
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: AppSpacing.md),

            // ── Info note ─────────────────────────────────────────────
            Container(
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                color:        theme.colorScheme.primaryContainer,
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    Icons.email_outlined,
                    size:  16,
                    color: theme.colorScheme.primary,
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: Text(
                      'A detailed email with status information has been sent to you. '
                      'Please check your inbox.',
                      style: TextStyle(
                        fontSize: 12,
                        color:    theme.colorScheme.onPrimaryContainer,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: AppSpacing.md),

            // ── CTA ───────────────────────────────────────────────────
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  SchoolsVerifyService.saveStatistic(
                    title:       'Check Status Bottom Sheet',
                    description: 'Close Button Clicked',
                    sessionId:   sp.sessionId,
                  );
                  Navigator.pushNamed(context, 'home');
                },
                child: const Text('BACK TO HOME'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StatusRow extends StatelessWidget {
  final IconData icon;
  final String   label;
  final String?  value;
  final Widget?  child;

  const _StatusRow({
    required this.icon,
    required this.label,
    this.value,
    this.child,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Icon(icon, size: 16, color: theme.colorScheme.onSurfaceVariant),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(
            label,
            style: theme.textTheme.bodySmall!.copyWith(
              color:      theme.colorScheme.onSurfaceVariant,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        child ?? Text(
          value ?? '—',
          style: theme.textTheme.bodyMedium!.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }
}

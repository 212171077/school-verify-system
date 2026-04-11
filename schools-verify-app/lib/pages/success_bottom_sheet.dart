import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

class SuccessBottomSheet extends StatelessWidget {
  final String title;
  final String message;
  final String navTo;
  final String eventDesc;
  final String eventTitle;

  const SuccessBottomSheet({
    super.key,
    required this.title,
    required this.message,
    required this.navTo,
    required this.eventDesc,
    required this.eventTitle,
  });

  @override
  Widget build(BuildContext context) {
    final sp    = Provider.of<SessionProvider>(context, listen: false);
    final theme = Theme.of(context);

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg, AppSpacing.sm, AppSpacing.lg, AppSpacing.lg,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // ── Success icon ──────────────────────────────────────────
            Container(
              width:  72,
              height: 72,
              decoration: const BoxDecoration(
                color:  AppColors.successContainer,
                shape:  BoxShape.circle,
              ),
              child: const Icon(
                Icons.check_circle_rounded,
                size:  40,
                color: AppColors.success,
              ),
            ),
            const SizedBox(height: AppSpacing.md),

            // ── Title ─────────────────────────────────────────────────
            Text(
              title,
              style: theme.textTheme.titleLarge!.copyWith(
                color: AppColors.success,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.sm),

            // ── Message ───────────────────────────────────────────────
            Text(
              message,
              style: theme.textTheme.bodyMedium!.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.xl),

            // ── CTA ───────────────────────────────────────────────────
            SizedBox(
              width:  double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.success,
                  foregroundColor: Colors.white,
                  minimumSize:     const Size(double.infinity, 48),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                  ),
                ),
                onPressed: () {
                  SchoolsVerifyService.saveStatistic(
                    title:       eventTitle,
                    description: eventDesc,
                    sessionId:   sp.sessionId,
                  );
                  if (navTo.isEmpty) {
                    Navigator.pop(context);
                  } else {
                    Navigator.pushNamed(context, navTo);
                  }
                },
                child: const Text('DONE'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

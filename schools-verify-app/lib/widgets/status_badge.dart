import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

/// Reusable status badge.  Pass [status] as an UPPERCASE string;
/// the widget will map it to the right colour automatically.
class StatusBadge extends StatelessWidget {
  final String status;
  final double fontSize;

  const StatusBadge({
    super.key,
    required this.status,
    this.fontSize = 11,
  });

  @override
  Widget build(BuildContext context) {
    final lower = status.toLowerCase();
    Color bg;
    Color fg;
    IconData icon;

    if (lower == 'open' || lower == 'active' || lower == 'verified') {
      bg   = AppColors.successContainer;
      fg   = AppColors.success;
      icon = Icons.check_circle_rounded;
    } else if (lower == 'pending' || lower == 'under review') {
      bg   = AppColors.warningContainer;
      fg   = AppColors.warning;
      icon = Icons.hourglass_top_rounded;
    } else if (lower == 'closed' || lower == 'rejected') {
      bg   = AppColors.errorContainer;
      fg   = AppColors.error;
      icon = Icons.cancel_rounded;
    } else {
      bg   = AppColors.grey200;
      fg   = AppColors.grey600;
      icon = Icons.info_rounded;
    }

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.sm,
        vertical:   AppSpacing.xxs + 2,
      ),
      decoration: BoxDecoration(
        color:        bg,
        borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: fontSize + 2, color: fg),
          const SizedBox(width: 4),
          Text(
            status,
            style: TextStyle(
              color:       fg,
              fontSize:    fontSize,
              fontWeight:  FontWeight.w700,
              letterSpacing: 0.3,
            ),
          ),
        ],
      ),
    );
  }
}


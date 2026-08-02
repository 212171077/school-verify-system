import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

/// App-wide footer bar.
class AppFooter extends StatelessWidget {
  const AppFooter({super.key});

  @override
  Widget build(BuildContext context) {
    final year = DateTime.now().year;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final bg = isDark ? AppColors.surfaceDark : AppColors.primaryContainer;
    final fg = isDark ? AppColors.textSecondaryDark : AppColors.primary;

    return Container(
      color: bg,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical:   AppSpacing.sm,
      ),
      child: Row(
        children: [
          // Logo
          SizedBox(
            height: 40,
            child: Image.asset(
              'assets/images/dheat.png',
              fit: BoxFit.contain,
            ),
          ),
          Container(
            width: 1,
            height: 32,
            margin: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
            color: fg.withOpacity(0.25),
          ),
          Expanded(
            child: Text(
              '© $year Mashita Technologies (Pty) Ltd. All rights reserved.',
              style: TextStyle(
                fontFamily: 'OpenSans',
                color:      fg,
                fontSize:   10,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        ],
      ),
    );
  }
}


import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

/// Gradient page header that replaces the old heavy blue card.
/// Used as the top hero section of most inner pages.
class PageHeader extends StatelessWidget {
  final String title;
  final String? subtitle;
  final String? imagePath;
  final double imageHeight;

  const PageHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.imagePath,
    this.imageHeight = 160,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
          // ── Background image or solid gradient ─────────────────────────────
          ClipRRect(
            borderRadius: const BorderRadius.vertical(
              bottom: Radius.circular(AppSpacing.radiusXl),
            ),
            child: SizedBox(
              height: imageHeight,
              width:  double.infinity,
              child: imagePath != null
                  ? Image.asset(imagePath!, fit: BoxFit.cover)
                  : Container(
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          begin:  Alignment.topLeft,
                          end:    Alignment.bottomRight,
                          colors: [AppColors.primaryDark, AppColors.primaryLight],
                        ),
                      ),
                    ),
            ),
          ),

          // ── Gradient overlay ───────────────────────────────────────────────
          ClipRRect(
            borderRadius: const BorderRadius.vertical(
              bottom: Radius.circular(AppSpacing.radiusXl),
            ),
            child: Container(
              height: imageHeight,
              width:  double.infinity,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin:  Alignment.topCenter,
                  end:    Alignment.bottomCenter,
                  colors: [
                    AppColors.primaryDark.withOpacity(0.30),
                    AppColors.primaryDark.withOpacity(0.85),
                  ],
                ),
              ),
            ),
          ),

          // ── Text ───────────────────────────────────────────────────────────
          Positioned(
            bottom: 0,
            left:   0,
            right:  0,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.lg, 0, AppSpacing.lg, AppSpacing.lg,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize:       MainAxisSize.min,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      color:      Colors.white,
                      fontSize:   22,
                      fontWeight: FontWeight.w800,
                      fontFamily: 'OpenSans',
                      shadows: [
                        Shadow(
                          blurRadius: 6,
                          color:      Colors.black38,
                          offset:     Offset(0, 2),
                        ),
                      ],
                    ),
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: AppSpacing.xs),
                    Text(
                      subtitle!,
                      style: const TextStyle(
                        color:      Colors.white70,
                        fontSize:   12,
                        fontFamily: 'OpenSans',
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
    );
  }
}

/// Compact inline section heading used inside forms.
class SectionHeader extends StatelessWidget {
  final String title;
  final IconData? icon;

  const SectionHeader({super.key, required this.title, this.icon});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Row(
        children: [
          if (icon != null) ...[
            Icon(icon, size: 20, color: theme.colorScheme.primary),
            const SizedBox(width: AppSpacing.sm),
          ],
          Text(
            title,
            style: theme.textTheme.titleMedium!.copyWith(
              color:       theme.colorScheme.primary,
              fontWeight:  FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }
}


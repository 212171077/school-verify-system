import 'package:flutter/material.dart';
import '../theme/app_spacing.dart';
import '../theme/app_colors.dart';

/// Header variants supported by the MainHeaderCard
enum HeaderVariant { compact, expanded, minimal }

/// Modern, reusable main header card used across the app. This replaces the
/// legacy PageHeader and provides several variants and configuration options.
class MainHeaderCard extends StatelessWidget {
  final String title;
  final String? subtitle;
  final String? imagePath; // kept for backward-compat but no longer used as background
  final IconData? leadingIcon; // prefer icon over image
  final double imageHeight;
  final HeaderVariant variant;
  final Widget? trailing;

  const MainHeaderCard({
    super.key,
    required this.title,
    this.subtitle,
    this.imagePath,
    this.leadingIcon,
    this.imageHeight = 160,
    this.variant = HeaderVariant.expanded,
    this.trailing,
  });

  IconData? _suggestIconForTitle(String title) {
    final t = title.toLowerCase();
    if (t.contains('safety') || t.contains('incident')) return Icons.shield_rounded;
    if (t.contains('report')) return Icons.report_rounded;
    if (t.contains('search')) return Icons.account_balance_rounded;
    if (t.contains('contact')) return Icons.chat_bubble_rounded;
    if (t.contains('status') || t.contains('check')) return Icons.track_changes_rounded;
    if (t.contains('school') || t.contains('institution')) return Icons.account_balance_rounded;
    if (t.contains('home') || t.contains('welcome')) return Icons.home_rounded;
    if (t.contains('achiever')) return Icons.star_rounded;
    return Icons.info_outline;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    // Gradient used for expanded variant; adapts to dark mode by using
    // slightly different tones.
    final gradientColors = isDark
        ? [AppColors.primaryDark, AppColors.primaryLight]
        : [AppColors.primary, AppColors.primaryLight];

    // Common card decoration
    final decoration = BoxDecoration(
      // Always use the gradient decoration (background images were removed)
      gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: gradientColors),
      borderRadius: BorderRadius.vertical(bottom: Radius.circular(AppSpacing.radiusXl)),
      boxShadow: [
        BoxShadow(
          color: Colors.black.withAlpha(isDark ? 46 : 20),
          blurRadius: 10,
          offset: const Offset(0, 4),
        ),
      ],
    );

    // Always render gradient/surface header (no background images). If the
    // caller provided a leadingIcon we will use it for a visual illustration
    // instead of an image. This simplifies the header and ensures consistent
    // visuals across screens.

    // Non-image variants: render a solid/gradient card. If a leadingIcon is
    // provided (or can be suggested from the title), the expanded variant
    // will show a larger illustration to the right.
    final bool compact = variant == HeaderVariant.compact || variant == HeaderVariant.minimal;
    final verticalPadding = compact ? AppSpacing.md : AppSpacing.lg;

    final IconData? iconToShow = leadingIcon ?? _suggestIconForTitle(title);

    return Container(
      decoration: decoration,
      padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: verticalPadding),
      child: variant == HeaderVariant.expanded && iconToShow != null
          ? Row(
              children: [
                // Content on the left (title/subtitle)
                Expanded(child: _buildContent(theme, compact: false)),
                const SizedBox(width: AppSpacing.md),
                // Illustration on the right for expanded variant
                Container(
                  width: 88,
                  height: 88,
                  decoration: BoxDecoration(
                    color: Colors.white.withAlpha(24),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(iconToShow, size: 40, color: Colors.white),
                ),
              ],
            )
          : _buildContent(theme, compact: compact),
    );
  }

  Widget _buildContent(ThemeData theme, {required bool compact}) {
    final titleStyle = theme.textTheme.headlineSmall!.copyWith(
      color: Colors.white,
      fontWeight: FontWeight.w800,
    );
    final subtitleStyle = theme.textTheme.bodyMedium!.copyWith(
      color: Colors.white70,
    );

    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        // (Left badge removed) we display title/subtitle only; the
        // expanded variant shows a right-side illustration instead.

        // Title/subtitle
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(title, style: titleStyle, maxLines: 2, overflow: TextOverflow.ellipsis),
              if (subtitle != null && subtitle!.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.xs),
                Text(subtitle!, style: subtitleStyle, maxLines: 2, overflow: TextOverflow.ellipsis),
              ],
            ],
          ),
        ),

        if (trailing != null) ...[
          const SizedBox(width: AppSpacing.sm),
          trailing!,
        ],
      ],
    );
  }
}

/// Backwards-compatible PageHeader that maps to MainHeaderCard. Existing
/// call sites that used `PageHeader` will now receive the improved layout.
class PageHeader extends StatelessWidget {
  final String title;
  final String? subtitle;
  final String? imagePath;
  final double imageHeight;

  const PageHeader({super.key, required this.title, this.subtitle, this.imagePath, this.imageHeight = 160});

  @override
  Widget build(BuildContext context) => MainHeaderCard(
        title: title,
        subtitle: subtitle,
        imagePath: imagePath,
        imageHeight: imageHeight,
        variant: imagePath != null ? HeaderVariant.expanded : HeaderVariant.compact,
      );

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


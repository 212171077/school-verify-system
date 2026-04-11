import 'package:flutter/material.dart';
import 'package:html/parser.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../widgets/app_footer.dart';
import '../widgets/page_header.dart';

/// Compatibility shim — new code should import from
/// lib/theme/ and lib/widgets/ directly.
class Common {
  Common._();

  // ── Brand colour aliases ──────────────────────────────────────────────────
  static const Color primaryColor       = AppColors.primary;
  static const Color secondaryColor     = AppColors.primaryContainer;
  static const Color grey               = Color(0xFFADB5BD); // grey500
  static const Color dividerGreyColor   = AppColors.dividerLight;

  // ── Button styles ─────────────────────────────────────────────────────────
  static ButtonStyle getButtonStyle() => ElevatedButton.styleFrom(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        elevation: 2,
        minimumSize: const Size(double.infinity, 48),
        textStyle: const TextStyle(
          fontFamily:    'OpenSans',
          fontSize:      15,
          fontWeight:    FontWeight.w700,
          letterSpacing: 0.8,
        ),
      );

  static ButtonStyle getWizardButtonStyle() => OutlinedButton.styleFrom(
        foregroundColor: AppColors.primary,
        side:            const BorderSide(color: AppColors.primary, width: 1.5),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        padding: const EdgeInsets.symmetric(
          vertical: AppSpacing.sm + 4, horizontal: AppSpacing.lg,
        ),
        minimumSize: const Size(100, 44),
        textStyle: const TextStyle(
          fontFamily:    'OpenSans',
          fontSize:      14,
          fontWeight:    FontWeight.w700,
          letterSpacing: 0.8,
        ),
      );

  static ButtonStyle getWizardSubmitButtonStyle() => ElevatedButton.styleFrom(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        padding: const EdgeInsets.symmetric(
          vertical: AppSpacing.sm + 4, horizontal: AppSpacing.lg,
        ),
        minimumSize: const Size(100, 44),
        textStyle: const TextStyle(
          fontFamily:    'OpenSans',
          fontSize:      14,
          fontWeight:    FontWeight.w700,
          letterSpacing: 0.8,
        ),
      );

  // ── Input decoration ──────────────────────────────────────────────────────
  /// Build an InputDecoration that respects the current theme when [context]
  /// is provided. Older call sites that don't pass a context will retain the
  /// previous light-mode defaults for backward compatibility.
  static InputDecoration buildInputDecoration(String label, String hint, {BuildContext? context}) {
    final bool isDark = context != null && Theme.of(context).brightness == Brightness.dark;
    final fill = context != null
        ? (isDark ? Theme.of(context).colorScheme.surfaceVariant : Theme.of(context).colorScheme.surface)
        : AppColors.surfaceLight;
    final labelColor = context != null
        ? (isDark ? Theme.of(context).colorScheme.onSurfaceVariant : Theme.of(context).colorScheme.onSurfaceVariant)
        : const Color(0xFF6C757D);
    final hintColor = context != null
        ? (isDark ? AppColors.grey600 : AppColors.grey400)
        : AppColors.grey400;

    final theme = context != null ? Theme.of(context) : null;
    final floatingStyle = theme != null
        ? theme.textTheme.labelSmall!.copyWith(
            color: theme.brightness == Brightness.dark
                ? theme.colorScheme.onSurface
                : theme.colorScheme.primary,
            fontFamily: 'OpenSans',
            fontWeight: FontWeight.w600,
          )
        : const TextStyle(
            color: AppColors.primary,
            fontFamily: 'OpenSans',
            fontSize: 12,
            fontWeight: FontWeight.w600,
          );

    return InputDecoration(
      labelText: label,
      hintText:  hint,
      filled:    true,
      fillColor: fill,
      labelStyle: TextStyle(
        color:      labelColor,
        fontFamily: 'OpenSans',
        fontSize:   14,
      ),
      floatingLabelStyle: floatingStyle,
      hintStyle: TextStyle(
        fontFamily: 'OpenSans',
        color:      hintColor,
        fontSize:   14,
      ),
      contentPadding: const EdgeInsets.symmetric(
        vertical: AppSpacing.md, horizontal: AppSpacing.md,
      ),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        borderSide:   BorderSide(color: theme?.colorScheme.outline ?? AppColors.grey300),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        borderSide:   BorderSide(color: theme?.colorScheme.outline ?? AppColors.grey300),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        borderSide:   BorderSide(color: theme?.colorScheme.primary ?? AppColors.primary, width: 2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        borderSide:   BorderSide(color: theme?.colorScheme.error ?? AppColors.error),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        borderSide:   BorderSide(color: theme?.colorScheme.error ?? AppColors.error, width: 2),
      ),
    );
  }

  // ── Text styles ───────────────────────────────────────────────────────────
  static TextStyle getButtonTextStyle() => const TextStyle(
        fontSize:      15,
        fontWeight:    FontWeight.w700,
        fontFamily:    'OpenSans',
        color:         Colors.white,
        letterSpacing: 0.8,
      );

  static TextStyle getWizardButtonTextStyle() => const TextStyle(
        fontSize:      14,
        fontWeight:    FontWeight.w700,
        fontFamily:    'OpenSans',
        color:         AppColors.primary,
        letterSpacing: 0.8,
      );

  static TextStyle getWizardSubmitButtonTextStyle() => const TextStyle(
        fontSize:      14,
        fontWeight:    FontWeight.w700,
        fontFamily:    'OpenSans',
        color:         Colors.white,
        letterSpacing: 0.8,
      );

  // ── Page header cards ──────────────────────────────────────────────────────
  static Widget buildHomeCard(
    String title,
    String subTitle,
    String imagePath,
  ) => PageHeader(title: title, subtitle: subTitle, imagePath: imagePath);

  static Widget buildHomeCard1(String title, String subTitle) =>
      PageHeader(title: title, subtitle: subTitle);

  static Widget buildFormCardHeader(
    String title,
    String subTitle,
    String imagePath,
  ) => PageHeader(
        title:       title,
        subtitle:    subTitle,
        imagePath:   imagePath,
        imageHeight: 160,
      );

  // ── App bars ──────────────────────────────────────────────────────────────
  static AppBar buildHomeAppBar(BuildContext context) => AppBar(
        title: const Text('Schools Verify'),
        leading: const Icon(Icons.school_rounded),
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
        elevation: 0,
        flexibleSpace: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [AppColors.primaryDark, AppColors.primaryLight],
            ),
          ),
        ),
      );

  static AppBar buildWelcomeAppBar(BuildContext context) => AppBar(
        title:  const Text('Schools Verify'),
        leading: const Icon(Icons.school_rounded),
      );

  static AppBar buildAppBar(BuildContext context) => AppBar(
        title: const Text('Schools Verify'),
        leading: IconButton(
          icon:      const Icon(Icons.arrow_back_rounded),
          onPressed: () => Navigator.pop(context),
        ),
        actions: [
          IconButton(
            icon:      const Icon(Icons.home_rounded),
            onPressed: () => Navigator.pushNamed(context, 'home'),
          ),
        ],
        // Make the app bar appear as part of the same header by using the
        // same gradient and transparent background so it visually blends
        // into the PageHeader below.
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
        elevation: 0,
        flexibleSpace: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [AppColors.primaryDark, AppColors.primaryLight],
            ),
          ),
        ),
      );

  // ── Footer ────────────────────────────────────────────────────────────────
  static Widget get buildFooter => const AppFooter();

  // ── Loading indicator ─────────────────────────────────────────────────────
  static Widget buildProgressBar() => const Center(
        child: Padding(
          padding: EdgeInsets.all(AppSpacing.xxl),
          child: CircularProgressIndicator(color: AppColors.primary),
        ),
      );

  // ── Close button ─────────────────────────────────────────────────────────
  static Widget buildCloseOutlinedButton(
    BuildContext context,
    String navTo,
    String title,
    String eventDesc,
  ) {
    final sessionProvider = Provider.of<SessionProvider>(context, listen: false);
    return OutlinedButton(
      onPressed: () {
        SchoolsVerifyService.saveStatistic(
          title:       title,
          description: eventDesc,
          sessionId:   sessionProvider.sessionId,
        );
        if (navTo.isEmpty) {
          Navigator.pop(context);
        } else {
          Navigator.pushNamed(context, navTo);
        }
      },
      child: const Text('CLOSE'),
    );
  }

  // ── HTML utility ──────────────────────────────────────────────────────────
  static String parseHtmlString(String htmlString) {
    final document    = parse(htmlString);
    final parsedString= parse(document.body?.text).documentElement?.text;
    return parsedString ?? htmlString;
  }
}

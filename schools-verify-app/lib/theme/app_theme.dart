import 'package:flutter/material.dart';
import 'app_colors.dart';
import 'app_spacing.dart';

/// Full Material 3 ThemeData for light and dark modes.
class AppTheme {
  AppTheme._();

  static const String _fontFamily = 'OpenSans';

  // ── Shared text theme ─────────────────────────────────────────────────────
  static TextTheme _buildTextTheme(Color base) {
    return TextTheme(
      displayLarge:  TextStyle(fontFamily: _fontFamily, fontSize: 57, fontWeight: FontWeight.w300, letterSpacing: -0.25, color: base),
      displayMedium: TextStyle(fontFamily: _fontFamily, fontSize: 45, fontWeight: FontWeight.w300, color: base),
      displaySmall:  TextStyle(fontFamily: _fontFamily, fontSize: 36, fontWeight: FontWeight.w400, color: base),
      headlineLarge: TextStyle(fontFamily: _fontFamily, fontSize: 32, fontWeight: FontWeight.w700, color: base),
      headlineMedium:TextStyle(fontFamily: _fontFamily, fontSize: 26, fontWeight: FontWeight.w700, color: base),
      headlineSmall: TextStyle(fontFamily: _fontFamily, fontSize: 22, fontWeight: FontWeight.w600, color: base),
      titleLarge:    TextStyle(fontFamily: _fontFamily, fontSize: 20, fontWeight: FontWeight.w700, letterSpacing: 0.15, color: base),
      titleMedium:   TextStyle(fontFamily: _fontFamily, fontSize: 16, fontWeight: FontWeight.w600, letterSpacing: 0.15, color: base),
      titleSmall:    TextStyle(fontFamily: _fontFamily, fontSize: 14, fontWeight: FontWeight.w600, letterSpacing: 0.1,  color: base),
      bodyLarge:     TextStyle(fontFamily: _fontFamily, fontSize: 16, fontWeight: FontWeight.w400, letterSpacing: 0.5,  color: base),
      bodyMedium:    TextStyle(fontFamily: _fontFamily, fontSize: 14, fontWeight: FontWeight.w400, letterSpacing: 0.25, color: base),
      bodySmall:     TextStyle(fontFamily: _fontFamily, fontSize: 12, fontWeight: FontWeight.w400, letterSpacing: 0.4,  color: base),
      labelLarge:    TextStyle(fontFamily: _fontFamily, fontSize: 14, fontWeight: FontWeight.w700, letterSpacing: 1.25, color: base),
      labelMedium:   TextStyle(fontFamily: _fontFamily, fontSize: 12, fontWeight: FontWeight.w600, letterSpacing: 1.1,  color: base),
      labelSmall:    TextStyle(fontFamily: _fontFamily, fontSize: 11, fontWeight: FontWeight.w500, letterSpacing: 1.5,  color: base),
    );
  }

  // ── Button shared shape ───────────────────────────────────────────────────
  static final _buttonShape = RoundedRectangleBorder(
    borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
  );

  // ═════════════════════ LIGHT THEME ═══════════════════════════════════════
  static ThemeData get light {
    final cs = ColorScheme(
      brightness:            Brightness.light,
      primary:               AppColors.primary,
      onPrimary:             AppColors.onPrimary,
      primaryContainer:      AppColors.primaryContainer,
      onPrimaryContainer:    AppColors.onPrimaryContainer,
      secondary:             AppColors.secondary,
      onSecondary:           AppColors.onSecondary,
      secondaryContainer:    AppColors.secondaryContainer,
      onSecondaryContainer:  AppColors.onSecondaryContainer,
      tertiary:              AppColors.tertiary,
      onTertiary:            AppColors.onTertiary,
      tertiaryContainer:     AppColors.tertiaryContainer,
      onTertiaryContainer:   Color(0xFF5D1F00),
      error:                 AppColors.error,
      onError:               AppColors.onError,
      errorContainer:        AppColors.errorContainer,
      onErrorContainer:      Color(0xFF410002),
      background:            AppColors.backgroundLight,
      onBackground:          AppColors.textPrimaryLight,
      surface:               AppColors.surfaceLight,
      onSurface:             AppColors.textPrimaryLight,
      surfaceVariant:        AppColors.surfaceVariantLight,
      onSurfaceVariant:      AppColors.textSecondaryLight,
      outline:               AppColors.grey400,
      shadow:                Colors.black,
      inverseSurface:        AppColors.grey900,
      onInverseSurface:      AppColors.grey50,
      inversePrimary:        AppColors.primaryLight,
    );

    return ThemeData(
      useMaterial3:        true,
      colorScheme:         cs,
      fontFamily:          _fontFamily,
      scaffoldBackgroundColor: AppColors.backgroundLight,
      textTheme:           _buildTextTheme(AppColors.textPrimaryLight),

      // ── AppBar ──────────────────────────────────────────────────────────
      appBarTheme: AppBarTheme(
        backgroundColor:      AppColors.primary,
        foregroundColor:      Colors.white,
        elevation:            0,
        centerTitle:          true,
        titleTextStyle: const TextStyle(
          fontFamily: _fontFamily,
          fontSize:   18,
          fontWeight: FontWeight.w700,
          color:      Colors.white,
          letterSpacing: 0.5,
        ),
        iconTheme:            const IconThemeData(color: Colors.white),
        actionsIconTheme:     const IconThemeData(color: Colors.white),
      ),

      // ── Cards ────────────────────────────────────────────────────────────
      cardTheme: CardThemeData(
        elevation:            2,
        color:                AppColors.surfaceLight,
        surfaceTintColor:     Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        margin: const EdgeInsets.symmetric(
          horizontal: AppSpacing.sm,
          vertical:   AppSpacing.xs,
        ),
      ),

      // ── ElevatedButton ───────────────────────────────────────────────────
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor:    AppColors.primary,
          foregroundColor:    Colors.white,
          elevation:          2,
          minimumSize:        const Size(88, 48),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical:   AppSpacing.md,
          ),
          textStyle: const TextStyle(
            fontFamily:   _fontFamily,
            fontSize:     15,
            fontWeight:   FontWeight.w700,
            letterSpacing: 0.8,
          ),
          shape: _buttonShape,
        ),
      ),

      // ── OutlinedButton ───────────────────────────────────────────────────
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor:    AppColors.primary,
          minimumSize:        const Size(88, 48),
          side: const BorderSide(color: AppColors.primary, width: 1.5),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical:   AppSpacing.md,
          ),
          textStyle: const TextStyle(
            fontFamily:   _fontFamily,
            fontSize:     15,
            fontWeight:   FontWeight.w700,
            letterSpacing: 0.8,
          ),
          shape: _buttonShape,
        ),
      ),

      // ── TextButton ───────────────────────────────────────────────────────
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.primary,
          textStyle: const TextStyle(
            fontFamily:   _fontFamily,
            fontSize:     14,
            fontWeight:   FontWeight.w700,
            letterSpacing: 0.5,
          ),
        ),
      ),

      // ── InputDecoration ──────────────────────────────────────────────────
      inputDecorationTheme: InputDecorationTheme(
        filled:       true,
        fillColor:    AppColors.surfaceLight,
        labelStyle: const TextStyle(
          fontFamily: _fontFamily,
          color:      AppColors.grey600,
          fontSize:   14,
        ),
        hintStyle: const TextStyle(
          fontFamily: _fontFamily,
          color:      AppColors.grey400,
          fontSize:   14,
        ),
        floatingLabelStyle: const TextStyle(
          fontFamily:  _fontFamily,
          color:       AppColors.primary,
          fontSize:    12,
          fontWeight:  FontWeight.w600,
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical:   AppSpacing.md,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.grey300),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.grey300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.primary, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.error),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.error, width: 2),
        ),
      ),

      // ── Chip ─────────────────────────────────────────────────────────────
      chipTheme: ChipThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
        ),
      ),

      // ── Divider ───────────────────────────────────────────────────────────
      dividerTheme: const DividerThemeData(
        color:     AppColors.dividerLight,
        thickness: 1,
        space:     1,
      ),

      // ── BottomSheet ───────────────────────────────────────────────────────
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor:    AppColors.surfaceLight,
        surfaceTintColor:   Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        showDragHandle:     true,
      ),

      // ── ListTile ─────────────────────────────────────────────────────────
      listTileTheme: const ListTileThemeData(
        contentPadding: EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical:   AppSpacing.xs,
        ),
      ),
    );
  }

  // ═════════════════════ DARK THEME ════════════════════════════════════════
  static ThemeData get dark {
    final cs = ColorScheme(
      brightness:            Brightness.dark,
      primary:               AppColors.primaryLight,
      onPrimary:             Colors.white,
      primaryContainer:      AppColors.primaryDark,
      onPrimaryContainer:    AppColors.primaryContainer,
      secondary:             AppColors.secondaryLight,
      onSecondary:           Colors.white,
      secondaryContainer:    AppColors.secondary,
      onSecondaryContainer:  AppColors.secondaryContainer,
      tertiary:              Color(0xFFFFB74D),
      onTertiary:            Color(0xFF3E1F00),
      tertiaryContainer:     AppColors.tertiary,
      onTertiaryContainer:   Colors.white,
      error:                 Color(0xFFFF8A80),
      onError:               Color(0xFF690005),
      errorContainer:        Color(0xFF93000A),
      onErrorContainer:      Color(0xFFFFDAD6),
      background:            AppColors.backgroundDark,
      onBackground:          AppColors.textPrimaryDark,
      surface:               AppColors.surfaceDark,
      onSurface:             AppColors.textPrimaryDark,
      surfaceVariant:        AppColors.surfaceVariantDark,
      onSurfaceVariant:      AppColors.textSecondaryDark,
      outline:               AppColors.grey600,
      shadow:                Colors.black,
      inverseSurface:        AppColors.grey50,
      onInverseSurface:      AppColors.grey900,
      inversePrimary:        AppColors.primary,
    );

    return ThemeData(
      useMaterial3:        true,
      colorScheme:         cs,
      fontFamily:          _fontFamily,
      scaffoldBackgroundColor: AppColors.backgroundDark,
      textTheme:           _buildTextTheme(AppColors.textPrimaryDark),

      appBarTheme: const AppBarTheme(
        backgroundColor:  AppColors.surfaceDark,
        foregroundColor:  AppColors.textPrimaryDark,
        elevation:        0,
        centerTitle:      true,
        titleTextStyle: TextStyle(
          fontFamily: _fontFamily,
          fontSize:   18,
          fontWeight: FontWeight.w700,
          color:      AppColors.textPrimaryDark,
          letterSpacing: 0.5,
        ),
        iconTheme:        IconThemeData(color: AppColors.textPrimaryDark),
        actionsIconTheme: IconThemeData(color: AppColors.textPrimaryDark),
      ),

      cardTheme: CardThemeData(
        elevation:         2,
        color:             AppColors.surfaceDark,
        surfaceTintColor:  Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
        margin: const EdgeInsets.symmetric(
          horizontal: AppSpacing.sm,
          vertical:   AppSpacing.xs,
        ),
      ),

      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor:   AppColors.primaryLight,
          foregroundColor:   Colors.white,
          elevation:         2,
          minimumSize:       const Size(88, 48),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical:   AppSpacing.md,
          ),
          textStyle: const TextStyle(
            fontFamily:    _fontFamily,
            fontSize:      15,
            fontWeight:    FontWeight.w700,
            letterSpacing: 0.8,
          ),
          shape: _buttonShape,
        ),
      ),

      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor:   AppColors.primaryLight,
          minimumSize:       const Size(88, 48),
          side: const BorderSide(color: AppColors.primaryLight, width: 1.5),
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical:   AppSpacing.md,
          ),
          textStyle: const TextStyle(
            fontFamily:    _fontFamily,
            fontSize:      15,
            fontWeight:    FontWeight.w700,
            letterSpacing: 0.8,
          ),
          shape: _buttonShape,
        ),
      ),

      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.primaryLight,
          textStyle: const TextStyle(
            fontFamily:    _fontFamily,
            fontSize:      14,
            fontWeight:    FontWeight.w700,
            letterSpacing: 0.5,
          ),
        ),
      ),

      inputDecorationTheme: InputDecorationTheme(
        filled:       true,
        fillColor:    AppColors.surfaceVariantDark,
        labelStyle: const TextStyle(
          fontFamily: _fontFamily,
          color:      AppColors.textSecondaryDark,
          fontSize:   14,
        ),
        hintStyle: const TextStyle(
          fontFamily: _fontFamily,
          color:      AppColors.grey600,
          fontSize:   14,
        ),
        floatingLabelStyle: const TextStyle(
          fontFamily:  _fontFamily,
          color:       AppColors.primaryLight,
          fontSize:    12,
          fontWeight:  FontWeight.w600,
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical:   AppSpacing.md,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.grey600),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.grey600),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: AppColors.primaryLight, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: Color(0xFFFF8A80)),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          borderSide: const BorderSide(color: Color(0xFFFF8A80), width: 2),
        ),
      ),

      dividerTheme: const DividerThemeData(
        color:     AppColors.dividerDark,
        thickness: 1,
        space:     1,
      ),

      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor:   AppColors.surfaceDark,
        surfaceTintColor:  Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        showDragHandle: true,
      ),

      listTileTheme: const ListTileThemeData(
        contentPadding: EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical:   AppSpacing.xs,
        ),
      ),
    );
  }
}


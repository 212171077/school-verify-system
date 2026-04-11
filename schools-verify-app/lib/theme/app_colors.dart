import 'package:flutter/material.dart';

/// Design tokens — single source of truth for all colors.
class AppColors {
  AppColors._();

  // ── Brand / Primary palette ───────────────────────────────────────────────
  static const Color primary = Color(0xFF004B9C);
  static const Color primaryLight = Color(0xFF3A74CC);
  static const Color primaryDark = Color(0xFF002F6C);
  static const Color primaryContainer = Color(0xFFD6E4FF);
  static const Color onPrimary = Colors.white;
  static const Color onPrimaryContainer = Color(0xFF001B42);

  // ── Secondary / Teal ──────────────────────────────────────────────────────
  static const Color secondary = Color(0xFF00695C);
  static const Color secondaryLight = Color(0xFF439889);
  static const Color secondaryContainer = Color(0xFFB2DFDB);
  static const Color onSecondary = Colors.white;
  static const Color onSecondaryContainer = Color(0xFF00201C);

  // ── Tertiary / Amber accent ───────────────────────────────────────────────
  static const Color tertiary = Color(0xFFF57F17);
  static const Color tertiaryContainer = Color(0xFFFFE0B2);
  static const Color onTertiary = Colors.white;

  // ── Semantic ──────────────────────────────────────────────────────────────
  static const Color success = Color(0xFF2E7D32);
  static const Color successContainer = Color(0xFFC8E6C9);
  static const Color onSuccess = Colors.white;

  static const Color error = Color(0xFFB00020);
  static const Color errorContainer = Color(0xFFFFDAD6);
  static const Color onError = Colors.white;

  static const Color warning = Color(0xFFF57F17);
  static const Color warningContainer = Color(0xFFFFE0B2);

  // ── Neutral ───────────────────────────────────────────────────────────────
  static const Color grey50  = Color(0xFFF8F9FA);
  static const Color grey100 = Color(0xFFF1F3F5);
  static const Color grey200 = Color(0xFFE9ECEF);
  static const Color grey300 = Color(0xFFDEE2E6);
  static const Color grey400 = Color(0xFFCED4DA);
  static const Color grey500 = Color(0xFFADB5BD);
  static const Color grey600 = Color(0xFF6C757D);
  static const Color grey700 = Color(0xFF495057);
  static const Color grey800 = Color(0xFF343A40);
  static const Color grey900 = Color(0xFF212529);

  // ── Light surface / background ────────────────────────────────────────────
  static const Color backgroundLight = Color(0xFFF4F6FA);
  static const Color surfaceLight = Colors.white;
  static const Color surfaceVariantLight = Color(0xFFEEF2F8);
  static const Color dividerLight = Color(0x1E000000);

  // ── Dark surface / background (soft, not pure black) ─────────────────────
  static const Color backgroundDark = Color(0xFF111827);
  static const Color surfaceDark = Color(0xFF1F2937);
  static const Color surfaceVariantDark = Color(0xFF374151);
  static const Color dividerDark = Color(0x1EFFFFFF);

  // ── Text ─────────────────────────────────────────────────────────────────
  static const Color textPrimaryLight = Color(0xFF111827);
  static const Color textSecondaryLight = Color(0xFF6B7280);
  static const Color textDisabledLight = Color(0xFF9CA3AF);

  static const Color textPrimaryDark = Color(0xFFF9FAFB);
  static const Color textSecondaryDark = Color(0xFF9CA3AF);
  static const Color textDisabledDark = Color(0xFF6B7280);

  // ── Status badge colors ───────────────────────────────────────────────────
  static const Color statusOpen       = Color(0xFF2E7D32);
  static const Color statusPending    = Color(0xFFF57F17);
  static const Color statusClosed     = Color(0xFFB00020);
  static const Color statusVerified   = Color(0xFF004B9C);
  static const Color statusUnknown    = Color(0xFF6C757D);
}


import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Standardised text input with label, hint, optional prefix/suffix icon,
/// validation, and consistent styling inherited from ThemeData.
class AppTextField extends StatelessWidget {
  final String label;
  final String? hint;
  final TextEditingController? controller;
  final FormFieldValidator<String>? validator;
  final FormFieldSetter<String>? onSaved;
  final ValueChanged<String>? onChanged;
  final TextInputType? keyboardType;
  final int maxLines;
  final bool readOnly;
  final VoidCallback? onTap;
  final Widget? prefixIcon;
  final Widget? suffixIcon;
  final List<TextInputFormatter>? inputFormatters;
  final bool obscureText;
  final bool autofocus;
  final String? initialValue;
  final FocusNode? focusNode;

  const AppTextField({
    super.key,
    required this.label,
    this.hint,
    this.controller,
    this.validator,
    this.onSaved,
    this.onChanged,
    this.keyboardType,
    this.maxLines   = 1,
    this.readOnly   = false,
    this.onTap,
    this.prefixIcon,
    this.suffixIcon,
    this.inputFormatters,
    this.obscureText = false,
    this.autofocus   = false,
    this.initialValue,
    this.focusNode,
  });

  @override
  Widget build(BuildContext context) {
    return TextFormField(
      controller:      controller,
      validator:       validator,
      onSaved:         onSaved,
      onChanged:       onChanged,
      keyboardType:    keyboardType,
      maxLines:        maxLines,
      readOnly:        readOnly,
      onTap:           onTap,
      obscureText:     obscureText,
      autofocus:       autofocus,
      initialValue:    initialValue,
      focusNode:       focusNode,
      inputFormatters: inputFormatters,
      decoration: InputDecoration(
        labelText:  label,
        hintText:   hint,
        prefixIcon: prefixIcon,
        suffixIcon: suffixIcon,
      ),
    );
  }
}

/// A slim search bar (not a FormField).
class AppSearchBar extends StatelessWidget {
  final TextEditingController controller;
  final String hint;
  final VoidCallback? onInfoTap;

  const AppSearchBar({
    super.key,
    required this.controller,
    this.hint = 'Search...',
    this.onInfoTap,
  });

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      decoration: InputDecoration(
        hintText:  hint,
        prefixIcon: const Icon(Icons.search_rounded),
        suffixIcon: onInfoTap != null
            ? IconButton(
                icon: const Icon(Icons.info_outline_rounded),
                onPressed: onInfoTap,
              )
            : null,
      ),
    );
  }
}


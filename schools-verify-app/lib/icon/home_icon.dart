import 'package:flutter/material.dart';
import '../theme/app_spacing.dart';

/// Simple icon + label column used in grid-based home menus.
class HomeIcon extends StatelessWidget {
  final double   size;
  final Color    color;
  final IconData icon;
  final String   label;

  const HomeIcon({
    super.key,
    this.size  = 26.0,
    this.color = Colors.white,
    this.icon  = Icons.school_rounded,
    this.label = '',
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: size, color: color),
        const SizedBox(height: AppSpacing.xs),
        Text(
          label,
          style: TextStyle(
            fontSize:   11,
            color:      color,
            fontWeight: FontWeight.w600,
            fontFamily: 'OpenSans',
          ),
          textAlign: TextAlign.center,
          maxLines:  2,
          overflow:  TextOverflow.ellipsis,
        ),
      ],
    );
  }
}

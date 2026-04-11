import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

/// Horizontal step indicator for multi-page wizard forms.
class StepIndicator extends StatelessWidget {
  final int totalSteps;
  final int currentStep;
  final List<String> labels;

  const StepIndicator({
    super.key,
    required this.totalSteps,
    required this.currentStep,
    required this.labels,
  }) : assert(labels.length == totalSteps);

  @override
  Widget build(BuildContext context) {
    final theme   = Theme.of(context);
    final primary = theme.colorScheme.primary;
    final inactiveLine = theme.colorScheme.onSurface.withOpacity(0.12);
    final inactiveText = theme.colorScheme.onSurfaceVariant;

    return Padding(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical:   AppSpacing.sm,
      ),
      child: Row(
        children: List.generate(totalSteps * 2 - 1, (i) {
          if (i.isOdd) {
            // connector line
            final stepIdx = i ~/ 2;
            final completed = stepIdx < currentStep;
            return Expanded(
              child: Container(
                height: 2,
                color: completed ? primary : inactiveLine,
              ),
            );
          }
          // circle
          final stepIdx = i ~/ 2;
          final isCompleted = stepIdx < currentStep;
          final isActive    = stepIdx == currentStep;

           Color circleBg  = isCompleted || isActive ? primary : theme.colorScheme.surfaceVariant;
           Color circleText= isCompleted || isActive ? theme.colorScheme.onPrimary : theme.colorScheme.onSurfaceVariant;
          IconData? icon  = isCompleted ? Icons.check_rounded : null;

          return Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              AnimatedContainer(
                duration: const Duration(milliseconds: 300),
                width:  32,
                height: 32,
                decoration: BoxDecoration(
                  color:  circleBg,
                  shape:  BoxShape.circle,
                  boxShadow: isActive
                      ? [BoxShadow(color: primary.withOpacity(0.3), blurRadius: 6, spreadRadius: 1)]
                      : [],
                ),
                child: Center(
                  child: icon != null
                       ? Icon(icon, size: 16, color: theme.colorScheme.onPrimary)
                      : Text(
                          '${stepIdx + 1}',
                          style: TextStyle(
                            color:      circleText,
                            fontSize:   13,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                ),
              ),
              const SizedBox(height: AppSpacing.xs),
              SizedBox(
                width: 64,
                child: Text(
                  labels[stepIdx],
                  style: TextStyle(
                    fontSize:   9,
                    fontWeight: isActive ? FontWeight.w700 : FontWeight.w400,
                    color:      isActive || isCompleted
                        ? primary
                        : inactiveText,
                  ),
                  textAlign: TextAlign.center,
                  maxLines:  1,
                  overflow:  TextOverflow.ellipsis,
                ),
              ),
            ],
          );
        }),
      ),
    );
  }
}


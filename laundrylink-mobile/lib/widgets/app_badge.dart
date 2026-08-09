import 'package:flutter/material.dart';
import '../core/theme.dart';

enum BadgeTone { success, warning, danger, neutral, denim }

class AppBadge extends StatelessWidget {
  final String label;
  final BadgeTone tone;

  const AppBadge({super.key, required this.label, this.tone = BadgeTone.neutral});

  Color get _bg {
    switch (tone) {
      case BadgeTone.success:
        return AppColors.success.withOpacity(0.1);
      case BadgeTone.warning:
        return AppColors.warning.withOpacity(0.1);
      case BadgeTone.danger:
        return AppColors.danger.withOpacity(0.1);
      case BadgeTone.denim:
        return AppColors.denim50;
      case BadgeTone.neutral:
        return AppColors.ink.withOpacity(0.05);
    }
  }

  Color get _fg {
    switch (tone) {
      case BadgeTone.success:
        return AppColors.success;
      case BadgeTone.warning:
        return AppColors.warning;
      case BadgeTone.danger:
        return AppColors.danger;
      case BadgeTone.denim:
        return AppColors.denim600;
      case BadgeTone.neutral:
        return AppColors.inkSoft;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: _bg, borderRadius: BorderRadius.circular(999)),
      child: Text(
        label,
        style: TextStyle(color: _fg, fontSize: 12, fontWeight: FontWeight.w600),
      ),
    );
  }
}

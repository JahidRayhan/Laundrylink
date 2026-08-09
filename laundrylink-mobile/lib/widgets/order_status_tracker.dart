import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/order.dart';

enum _StageState { done, current, upcoming }

class OrderStatusTracker extends StatelessWidget {
  final String status;

  const OrderStatusTracker({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    if (OrderStatus.negativeTerminal.contains(status)) {
      return Row(
        children: [
          const Icon(Icons.circle, size: 10, color: AppColors.danger),
          const SizedBox(width: 8),
          Text(
            status,
            style: const TextStyle(
              color: AppColors.danger,
              fontWeight: FontWeight.w600,
              fontSize: 14,
            ),
          ),
        ],
      );
    }

    final stages = OrderStatus.lifecycle;
    final currentIndex = stages.indexOf(status);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: List.generate(stages.length, (i) {
        final state = i < currentIndex
            ? _StageState.done
            : i == currentIndex
                ? _StageState.current
                : _StageState.upcoming;
        final isLast = i == stages.length - 1;

        return _StageRow(
          label: stages[i],
          state: state,
          showLine: !isLast,
          lineFilled: i < currentIndex,
        );
      }),
    );
  }
}

class _StageRow extends StatelessWidget {
  final String label;
  final _StageState state;
  final bool showLine;
  final bool lineFilled;

  const _StageRow({
    required this.label,
    required this.state,
    required this.showLine,
    required this.lineFilled,
  });

  Color get _clipColor {
    switch (state) {
      case _StageState.done:
        return AppColors.denim500;
      case _StageState.current:
        return AppColors.marigold400;
      case _StageState.upcoming:
        return AppColors.line;
    }
  }

  @override
  Widget build(BuildContext context) {
    final isUpcoming = state == _StageState.upcoming;

    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Column(
            children: [
              _ClipIcon(color: _clipColor),
              if (showLine)
                Expanded(
                  child: Container(
                    width: 2,
                    margin: const EdgeInsets.symmetric(vertical: 2),
                    color: lineFilled ? AppColors.denim500 : AppColors.line,
                  ),
                ),
            ],
          ),
          const SizedBox(width: 12),
          Padding(
            padding: const EdgeInsets.only(bottom: 18, top: 2),
            child: Text(
              label,
              style: TextStyle(
                fontSize: 13,
                fontFamily: 'monospace',
                fontWeight: state == _StageState.current ? FontWeight.w700 : FontWeight.w500,
                color: isUpcoming
                    ? AppColors.inkSoft.withOpacity(0.5)
                    : state == _StageState.current
                        ? AppColors.marigold500
                        : AppColors.inkSoft,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// A small clothespin glyph - two prongs (a rounded rect split by a line)
/// echoing the web dashboard's StatusStepper.tsx signature element.
class _ClipIcon extends StatelessWidget {
  final Color color;
  const _ClipIcon({required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 16,
      height: 20,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(4),
      ),
      child: Center(
        child: Container(
          width: 1.5,
          height: 16,
          color: AppColors.paper,
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme.dart';
import '../../providers/partner_provider.dart';
import '../../widgets/app_badge.dart';

BadgeTone _toneFor(String status) {
  switch (status) {
    case 'Delivered':
      return BadgeTone.success;
    case 'Failed':
      return BadgeTone.danger;
    case 'PickedUp':
    case 'Assigned':
      return BadgeTone.denim;
    default:
      return BadgeTone.neutral;
  }
}

class PartnerHistoryScreen extends ConsumerWidget {
  const PartnerHistoryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final historyAsync = ref.watch(deliveryHistoryProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Delivery history')),
      body: historyAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load history.\n$err')),
        data: (jobs) {
          if (jobs.isEmpty) {
            return const Center(child: Text('No deliveries yet.'));
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(deliveryHistoryProvider),
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: jobs.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, i) {
                final job = jobs[i];
                final payout = job.order?['partnerPayout'];

                return Card(
                  child: ListTile(
                    title: Text(
                      'Order #${job.orderId.substring(job.orderId.length - 6).toUpperCase()}',
                      style: const TextStyle(fontFamily: 'monospace'),
                    ),
                    subtitle: payout != null ? Text('Payout: ৳$payout') : null,
                    trailing: AppBadge(label: job.status, tone: _toneFor(job.status)),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}

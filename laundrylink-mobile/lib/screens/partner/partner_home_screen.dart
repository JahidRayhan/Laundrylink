import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../models/delivery_partner.dart';
import '../../providers/partner_provider.dart';
import '../shared/notifications_screen.dart';

class PartnerHomeScreen extends ConsumerStatefulWidget {
  const PartnerHomeScreen({super.key});

  @override
  ConsumerState<PartnerHomeScreen> createState() => _PartnerHomeScreenState();
}

class _PartnerHomeScreenState extends ConsumerState<PartnerHomeScreen> {
  bool _busy = false;

  Future<void> _toggleAvailability(bool value) async {
    setState(() => _busy = true);
    try {
      await ref.read(partnerActionsProvider).setAvailability(value);
      ref.invalidate(partnerProfileProvider);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _accept(DeliveryJob job) async {
    setState(() => _busy = true);
    try {
      await ref.read(partnerActionsProvider).acceptDelivery(job.id);
      ref.invalidate(availableDeliveriesProvider);
      ref.invalidate(deliveryHistoryProvider);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _advanceActiveJob(DeliveryJob job) async {
    setState(() => _busy = true);
    try {
      final actions = ref.read(partnerActionsProvider);
      if (job.status == 'Assigned') {
        await actions.confirmPickup(job.id);
      } else if (job.status == 'PickedUp') {
        await actions.confirmDelivery(job.id);
      } else if (job.status == 'Delivered') {
        await actions.completeOrder(job.orderId);
      }
      ref.invalidate(deliveryHistoryProvider);
      ref.invalidate(availableDeliveriesProvider);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final profileAsync = ref.watch(partnerProfileProvider);
    final historyAsync = ref.watch(deliveryHistoryProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Your deliveries'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const NotificationsScreen()),
            ),
          ),
        ],
      ),
      body: profileAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('$err')),
        data: (partner) {
          if (partner == null) return const SizedBox.shrink();

          return Column(
            children: [
              Container(
                color: AppColors.surface,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                child: Row(
                  children: [
                    Icon(
                      partner.isAvailable ? Icons.wifi_tethering : Icons.wifi_tethering_off,
                      color: partner.isAvailable ? AppColors.success : AppColors.inkSoft,
                      size: 18,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      partner.isAvailable ? 'Online — visible for new jobs' : 'Offline',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                    const Spacer(),
                    Switch(
                      value: partner.isAvailable,
                      onChanged: _busy ? null : _toggleAvailability,
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: historyAsync.when(
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (err, _) => Center(child: Text('$err')),
                  data: (history) {
                    final activeJob = history.where(
                      (j) => ['Assigned', 'PickedUp', 'Delivered'].contains(j.status),
                    ).toList();
                    final active = activeJob.isNotEmpty ? activeJob.first : null;

                    if (active != null) {
                      return _ActiveJobCard(job: active, busy: _busy, onAdvance: () => _advanceActiveJob(active));
                    }

                    return _AvailableJobsList(busy: _busy, onAccept: _accept);
                  },
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _ActiveJobCard extends StatelessWidget {
  final DeliveryJob job;
  final bool busy;
  final VoidCallback onAdvance;

  const _ActiveJobCard({required this.job, required this.busy, required this.onAdvance});

  String get _actionLabel {
    switch (job.status) {
      case 'Assigned':
        return 'Confirm pickup from shop';
      case 'PickedUp':
        return 'Confirm delivered to customer';
      case 'Delivered':
        return 'Complete order & finalize payout';
      default:
        return 'Continue';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Active delivery', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 6),
              Text(
                'Order #${job.orderId.substring(job.orderId.length - 6).toUpperCase()}',
                style: const TextStyle(fontFamily: 'monospace', color: AppColors.inkSoft),
              ),
              const SizedBox(height: 4),
              Text('Status: ${job.status}', style: Theme.of(context).textTheme.bodyMedium),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: busy ? null : onAdvance,
                child: Text(_actionLabel),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AvailableJobsList extends ConsumerWidget {
  final bool busy;
  final void Function(DeliveryJob) onAccept;

  const _AvailableJobsList({required this.busy, required this.onAccept});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final availableAsync = ref.watch(availableDeliveriesProvider);

    return availableAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => Center(child: Text('$err')),
      data: (jobs) {
        if (jobs.isEmpty) {
          return const Center(child: Text('No deliveries waiting right now.'));
        }
        return RefreshIndicator(
          onRefresh: () async => ref.invalidate(availableDeliveriesProvider),
          child: ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: jobs.length,
            separatorBuilder: (_, __) => const SizedBox(height: 10),
            itemBuilder: (context, i) {
              final job = jobs[i];
              final pickupAddr = job.order?['pickupAddress'] as String?;
              final deliveryAddr = job.order?['deliveryAddress'] as String?;

              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Order #${job.orderId.substring(job.orderId.length - 6).toUpperCase()}',
                        style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 6),
                      if (pickupAddr != null) Text('Pickup: $pickupAddr'),
                      if (deliveryAddr != null) Text('Deliver: $deliveryAddr'),
                      const SizedBox(height: 10),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: busy ? null : () => onAccept(job),
                          child: const Text('Accept delivery'),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }
}

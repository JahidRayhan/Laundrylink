import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../models/order.dart';
import '../../providers/shop_owner_provider.dart';
import '../../widgets/app_badge.dart';
import '../../widgets/order_status_tracker.dart';

// Mirrors the backend's SHOP_ALLOWED_TRANSITIONS map (order.controller.ts)
// so this UI only ever offers actions the API will actually accept.
final Map<String, ({String label, String to})> _nextAction = {
  OrderStatus.pending: (label: 'Accept order', to: OrderStatus.shopAccepted),
  OrderStatus.pickedUp: (label: 'Start processing', to: OrderStatus.processing),
  OrderStatus.processing: (label: 'Mark ready for delivery', to: OrderStatus.readyForDelivery),
};

BadgeTone _toneFor(String status) {
  if (status == OrderStatus.completed) return BadgeTone.success;
  if (OrderStatus.negativeTerminal.contains(status)) return BadgeTone.danger;
  if (status == OrderStatus.pending) return BadgeTone.warning;
  return BadgeTone.denim;
}

class ShopOrdersScreen extends ConsumerStatefulWidget {
  const ShopOrdersScreen({super.key});

  @override
  ConsumerState<ShopOrdersScreen> createState() => _ShopOrdersScreenState();
}

class _ShopOrdersScreenState extends ConsumerState<ShopOrdersScreen> {
  String _filter = 'active'; // active | completed | all
  String? _busyOrderId;

  Future<void> _advance(Order order, String status) async {
    setState(() => _busyOrderId = order.id);
    try {
      await ref.read(shopOwnerActionsProvider).updateOrderStatus(order.id, status);
      ref.invalidate(myShopOrdersProvider);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _busyOrderId = null);
    }
  }

  Future<void> _reject(Order order) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Reject this order?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Keep')),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Reject', style: TextStyle(color: AppColors.danger)),
          ),
        ],
      ),
    );
    if (confirmed == true) {
      await _advance(order, OrderStatus.rejected);
    }
  }

  @override
  Widget build(BuildContext context) {
    final ordersAsync = ref.watch(myShopOrdersProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Orders')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: SegmentedButton<String>(
              segments: const [
                ButtonSegment(value: 'active', label: Text('Active')),
                ButtonSegment(value: 'completed', label: Text('Completed')),
                ButtonSegment(value: 'all', label: Text('All')),
              ],
              selected: {_filter},
              onSelectionChanged: (s) => setState(() => _filter = s.first),
            ),
          ),
          Expanded(
            child: ordersAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (err, _) => Center(child: Text('Could not load orders.\n$err')),
              data: (orders) {
                final filtered = orders.where((o) {
                  if (_filter == 'all') return true;
                  if (_filter == 'completed') return o.orderStatus == OrderStatus.completed;
                  return ![
                    OrderStatus.completed,
                    OrderStatus.cancelled,
                    OrderStatus.rejected,
                  ].contains(o.orderStatus);
                }).toList();

                if (filtered.isEmpty) {
                  return const Center(child: Text('No orders in this view.'));
                }

                return RefreshIndicator(
                  onRefresh: () async => ref.invalidate(myShopOrdersProvider),
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: filtered.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (context, i) {
                      final order = filtered[i];
                      final action = _nextAction[order.orderStatus];
                      final canReject = order.orderStatus == OrderStatus.pending;
                      final busy = _busyOrderId == order.id;

                      return Card(
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      order.items.map((i) => '${i.serviceName} ×${i.quantity}').join(', '),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  Text(
                                    '${AppConfig.currencySymbol}${order.grandTotal.toStringAsFixed(0)}',
                                    style: const TextStyle(fontWeight: FontWeight.w700),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 4),
                              AppBadge(label: order.orderStatus, tone: _toneFor(order.orderStatus)),
                              const SizedBox(height: 10),
                              OrderStatusTracker(status: order.orderStatus),
                              const SizedBox(height: 4),
                              if (canReject || action != null)
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.end,
                                  children: [
                                    if (canReject)
                                      TextButton(
                                        onPressed: busy ? null : () => _reject(order),
                                        child: const Text('Reject', style: TextStyle(color: AppColors.danger)),
                                      ),
                                    if (action != null)
                                      ElevatedButton(
                                        onPressed: busy ? null : () => _advance(order, action.to),
                                        child: Text(busy ? '...' : action.label),
                                      ),
                                  ],
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

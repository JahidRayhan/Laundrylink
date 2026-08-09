import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../models/order.dart';
import '../../providers/order_provider.dart';
import '../../widgets/app_badge.dart';
import 'order_detail_screen.dart';

BadgeTone _toneFor(String status) {
  if (status == OrderStatus.completed) return BadgeTone.success;
  if (OrderStatus.negativeTerminal.contains(status)) return BadgeTone.danger;
  if (status == OrderStatus.pending) return BadgeTone.warning;
  return BadgeTone.denim;
}

class CustomerOrdersScreen extends ConsumerWidget {
  const CustomerOrdersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ordersAsync = ref.watch(myOrdersProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Your orders')),
      body: ordersAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load orders.\n$err')),
        data: (orders) {
          if (orders.isEmpty) {
            return const Center(child: Text('No orders yet.'));
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(myOrdersProvider),
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: orders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, i) {
                final order = orders[i];
                return Card(
                  child: ListTile(
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => OrderDetailScreen(orderId: order.id)),
                    ),
                    title: Text(
                      order.items.map((i) => '${i.serviceName} ×${i.quantity}').join(', '),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    subtitle: Text(
                      '#${order.id.substring(order.id.length - 6).toUpperCase()} · '
                      '${AppConfig.currencySymbol}${order.grandTotal.toStringAsFixed(0)}',
                    ),
                    trailing: AppBadge(label: order.orderStatus, tone: _toneFor(order.orderStatus)),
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

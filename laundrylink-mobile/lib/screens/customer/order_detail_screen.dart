import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../models/order.dart';
import '../../providers/order_provider.dart';
import '../../widgets/order_status_tracker.dart';

class OrderDetailScreen extends ConsumerWidget {
  final String orderId;
  const OrderDetailScreen({super.key, required this.orderId});

  Future<void> _cancel(BuildContext context, WidgetRef ref) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Cancel this order?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Keep order')),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Cancel order', style: TextStyle(color: AppColors.danger)),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    try {
      await ref.read(orderActionsProvider).cancelOrder(orderId);
      ref.invalidate(orderDetailProvider(orderId));
      ref.invalidate(myOrdersProvider);
    } on ApiException catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }

  Future<void> _openReviewSheet(BuildContext context, WidgetRef ref) async {
    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (_) => _ReviewSheet(orderId: orderId),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final orderAsync = ref.watch(orderDetailProvider(orderId));

    return Scaffold(
      appBar: AppBar(title: const Text('Order details')),
      body: orderAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load order.\n$err')),
        data: (order) {
          final canCancel = [OrderStatus.pending, OrderStatus.shopAccepted].contains(order.orderStatus);
          final canReview = order.orderStatus == OrderStatus.completed;

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                '#${order.id.substring(order.id.length - 6).toUpperCase()}',
                style: const TextStyle(fontFamily: 'monospace', color: AppColors.inkSoft),
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: OrderStatusTracker(status: order.orderStatus),
                ),
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Items', style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 8),
                      ...order.items.map(
                        (item) => Padding(
                          padding: const EdgeInsets.symmetric(vertical: 3),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('${item.serviceName} ×${item.quantity}'),
                              Text(
                                '${AppConfig.currencySymbol}${item.lineTotalDisplay}',
                              ),
                            ],
                          ),
                        ),
                      ),
                      const Divider(height: 20),
                      _priceRow('Subtotal', order.totalPrice),
                      _priceRow('Delivery charge', order.deliveryCharge),
                      const Divider(height: 20),
                      _priceRow('Total', order.grandTotal, bold: true),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Delivery', style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 8),
                      Text('Pickup: ${order.pickupAddress}'),
                      const SizedBox(height: 4),
                      Text('Delivery: ${order.deliveryAddress}'),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
              if (canCancel)
                OutlinedButton(
                  onPressed: () => _cancel(context, ref),
                  child: const Text('Cancel order', style: TextStyle(color: AppColors.danger)),
                ),
              if (canReview)
                ElevatedButton(
                  onPressed: () => _openReviewSheet(context, ref),
                  child: const Text('Leave a review'),
                ),
            ],
          );
        },
      ),
    );
  }

  Widget _priceRow(String label, double amount, {bool bold = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Text(
            '${AppConfig.currencySymbol}${amount.toStringAsFixed(0)}',
            style: TextStyle(fontWeight: bold ? FontWeight.w700 : FontWeight.w400),
          ),
        ],
      ),
    );
  }
}

class _ReviewSheet extends ConsumerStatefulWidget {
  final String orderId;
  const _ReviewSheet({required this.orderId});

  @override
  ConsumerState<_ReviewSheet> createState() => _ReviewSheetState();
}

class _ReviewSheetState extends ConsumerState<_ReviewSheet> {
  int _shopRating = 5;
  int _deliveryRating = 5;
  final _commentController = TextEditingController();
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() {
      _submitting = true;
      _error = null;
    });
    try {
      await ref.read(orderActionsProvider).submitReview(
            orderId: widget.orderId,
            shopRating: _shopRating,
            deliveryRating: _deliveryRating,
            comment: _commentController.text.trim(),
          );
      if (mounted) Navigator.pop(context);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Thanks for your feedback!')),
        );
      }
    } on ApiException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  Widget _starRow(String label, int value, ValueChanged<int> onChanged) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: Theme.of(context).textTheme.bodyMedium),
        Row(
          children: List.generate(5, (i) {
            final starValue = i + 1;
            return IconButton(
              icon: Icon(
                starValue <= value ? Icons.star : Icons.star_border,
                color: AppColors.marigold400,
              ),
              onPressed: () => onChanged(starValue),
            );
          }),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Rate your order', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 12),
          _starRow('Shop', _shopRating, (v) => setState(() => _shopRating = v)),
          _starRow('Delivery partner', _deliveryRating, (v) => setState(() => _deliveryRating = v)),
          const SizedBox(height: 8),
          TextField(
            controller: _commentController,
            decoration: const InputDecoration(labelText: 'Comment (optional)'),
            maxLines: 3,
          ),
          if (_error != null) ...[
            const SizedBox(height: 8),
            Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13)),
          ],
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: _submitting ? null : _submit,
            child: _submitting
                ? const SizedBox(
                    height: 18,
                    width: 18,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Text('Submit review'),
          ),
        ],
      ),
    );
  }
}

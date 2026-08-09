import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../providers/cart_provider.dart';
import '../../providers/order_provider.dart';
import 'order_detail_screen.dart';

class CartScreen extends ConsumerStatefulWidget {
  const CartScreen({super.key});

  @override
  ConsumerState<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends ConsumerState<CartScreen> {
  final _pickupController = TextEditingController();
  final _deliveryController = TextEditingController();
  bool _sameAddress = true;
  bool _placing = false;
  String? _error;

  @override
  void dispose() {
    _pickupController.dispose();
    _deliveryController.dispose();
    super.dispose();
  }

  Future<void> _placeOrder() async {
    final cart = ref.read(cartProvider);
    if (cart.shop == null || cart.items.isEmpty) return;

    if (_pickupController.text.trim().isEmpty) {
      setState(() => _error = 'Enter a pickup address.');
      return;
    }

    setState(() {
      _placing = true;
      _error = null;
    });

    try {
      final deliveryAddress =
          _sameAddress ? _pickupController.text.trim() : _deliveryController.text.trim();

      final order = await ref.read(orderActionsProvider).placeOrder(
            shopId: cart.shop!.id,
            items: cart.items
                .map((i) => {'serviceId': i.service.id, 'quantity': i.quantity})
                .toList(),
            pickupAddress: _pickupController.text.trim(),
            deliveryAddress: deliveryAddress,
          );

      ref.read(cartProvider.notifier).clear();
      ref.invalidate(myOrdersProvider);

      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => OrderDetailScreen(orderId: order.id)),
        );
      }
    } on ApiException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _placing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cart = ref.watch(cartProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Your cart')),
      body: cart.items.isEmpty
          ? const Center(child: Text('Your cart is empty.'))
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(cart.shop?.shopName ?? '', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 12),
                Card(
                  child: Column(
                    children: cart.items.map((item) {
                      return ListTile(
                        title: Text(item.service.serviceName),
                        subtitle: Text(
                          '${AppConfig.currencySymbol}${item.service.price.toStringAsFixed(0)} each',
                        ),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.remove_circle_outline, size: 20),
                              onPressed: () => ref
                                  .read(cartProvider.notifier)
                                  .updateQuantity(item.service.id, item.quantity - 1),
                            ),
                            Text('${item.quantity}'),
                            IconButton(
                              icon: const Icon(Icons.add_circle_outline, size: 20),
                              onPressed: () => ref
                                  .read(cartProvider.notifier)
                                  .updateQuantity(item.service.id, item.quantity + 1),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                  ),
                ),
                const SizedBox(height: 16),
                Text('Delivery details', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                TextField(
                  controller: _pickupController,
                  decoration: const InputDecoration(labelText: 'Pickup address'),
                  maxLines: 2,
                ),
                const SizedBox(height: 10),
                CheckboxListTile(
                  contentPadding: EdgeInsets.zero,
                  value: _sameAddress,
                  onChanged: (v) => setState(() => _sameAddress = v ?? true),
                  title: const Text('Deliver to the same address'),
                  controlAffinity: ListTileControlAffinity.leading,
                ),
                if (!_sameAddress)
                  TextField(
                    controller: _deliveryController,
                    decoration: const InputDecoration(labelText: 'Delivery address'),
                    maxLines: 2,
                  ),
                const SizedBox(height: 16),
                _SummaryRow(
                  label: 'Subtotal',
                  value: '${AppConfig.currencySymbol}${cart.subtotal.toStringAsFixed(0)}',
                ),
                const _SummaryRow(
                  label: 'Delivery',
                  value: 'Calculated at checkout',
                  muted: true,
                ),
                if (_error != null) ...[
                  const SizedBox(height: 10),
                  Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13)),
                ],
              ],
            ),
      bottomNavigationBar: cart.items.isEmpty
          ? null
          : SafeArea(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: ElevatedButton(
                  onPressed: _placing ? null : _placeOrder,
                  child: _placing
                      ? const SizedBox(
                          height: 18,
                          width: 18,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Place order'),
                ),
              ),
            ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  final String label;
  final String value;
  final bool muted;

  const _SummaryRow({required this.label, required this.value, this.muted = false});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: Theme.of(context).textTheme.bodyMedium),
          Text(
            value,
            style: TextStyle(
              fontWeight: muted ? FontWeight.w400 : FontWeight.w600,
              color: muted ? AppColors.inkSoft : AppColors.ink,
              fontStyle: muted ? FontStyle.italic : FontStyle.normal,
            ),
          ),
        ],
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../providers/shop_provider.dart';
import '../../providers/cart_provider.dart';
import '../../models/service.dart';
import 'cart_screen.dart';

class ShopDetailScreen extends ConsumerWidget {
  final String shopId;
  const ShopDetailScreen({super.key, required this.shopId});

  Future<void> _addToCart(BuildContext context, WidgetRef ref, LaundryService service) async {
    final shopAsync = ref.read(shopDetailProvider(shopId));
    final shop = shopAsync.valueOrNull;
    if (shop == null) return;

    final cartNotifier = ref.read(cartProvider.notifier);

    if (cartNotifier.wouldConflict(shop)) {
      final confirmed = await showDialog<bool>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Start a new order?'),
          content: Text(
            'Your cart has items from a different shop. Adding from ${shop.shopName} '
            'will clear your current cart.',
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
            TextButton(
              onPressed: () => Navigator.pop(ctx, true),
              child: const Text('Clear & continue'),
            ),
          ],
        ),
      );
      if (confirmed != true) return;
    }

    cartNotifier.addItem(shop, service);
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${service.serviceName} added to cart'), duration: const Duration(seconds: 1)),
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final shopAsync = ref.watch(shopDetailProvider(shopId));
    final servicesAsync = ref.watch(shopServicesProvider(shopId));
    final cart = ref.watch(cartProvider);

    return Scaffold(
      appBar: AppBar(
        title: shopAsync.whenOrNull(data: (s) => Text(s.shopName)) ?? const Text('Shop'),
      ),
      body: shopAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load shop.\n$err')),
        data: (shop) {
          return Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (shop.description != null && shop.description!.isNotEmpty) ...[
                      Text(shop.description!, style: Theme.of(context).textTheme.bodyMedium),
                      const SizedBox(height: 6),
                    ],
                    Row(
                      children: [
                        const Icon(Icons.location_on_outlined, size: 15, color: AppColors.inkSoft),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(shop.address, style: Theme.of(context).textTheme.bodyMedium),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: servicesAsync.when(
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (err, _) => Center(child: Text('Could not load services.\n$err')),
                  data: (services) {
                    if (services.isEmpty) {
                      return const Center(child: Text('No services listed yet.'));
                    }
                    return ListView.separated(
                      padding: const EdgeInsets.all(16),
                      itemCount: services.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 8),
                      itemBuilder: (context, i) {
                        final service = services[i];
                        return Card(
                          child: ListTile(
                            title: Text(service.serviceName),
                            subtitle: service.description != null
                                ? Text(service.description!)
                                : (service.estimatedTime != null
                                    ? Text('~${service.estimatedTime}h turnaround')
                                    : null),
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  '${AppConfig.currencySymbol}${service.price.toStringAsFixed(0)}',
                                  style: const TextStyle(fontWeight: FontWeight.w600),
                                ),
                                const SizedBox(width: 8),
                                IconButton(
                                  icon: const Icon(Icons.add_circle, color: AppColors.denim500),
                                  onPressed: () => _addToCart(context, ref, service),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    );
                  },
                ),
              ),
            ],
          );
        },
      ),
      bottomNavigationBar: cart.itemCount > 0
          ? SafeArea(
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: ElevatedButton(
                  onPressed: () => Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const CartScreen()),
                  ),
                  child: Text(
                    'View cart (${cart.itemCount}) · ${AppConfig.currencySymbol}${cart.subtotal.toStringAsFixed(0)}',
                  ),
                ),
              ),
            )
          : null,
    );
  }
}

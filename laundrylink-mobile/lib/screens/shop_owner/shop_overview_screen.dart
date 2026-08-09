import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme.dart';
import '../../models/order.dart';
import '../../providers/shop_owner_provider.dart';
import '../../widgets/app_badge.dart';
import '../shared/notifications_screen.dart';

class ShopOverviewScreen extends ConsumerWidget {
  const ShopOverviewScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final shopAsync = ref.watch(myShopProvider);
    final ordersAsync = ref.watch(myShopOrdersProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Your shop'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const NotificationsScreen()),
            ),
          ),
        ],
      ),
      body: shopAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('$err')),
        data: (shop) {
          if (shop == null) return const SizedBox.shrink();
          final isOrderable = shop.isOrderable;

          return RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(myShopProvider);
              ref.invalidate(myShopOrdersProvider);
            },
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(shop.shopName, style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 4),
                Text(shop.address, style: Theme.of(context).textTheme.bodyMedium),
                const SizedBox(height: 16),

                // Status is the thing a shop owner most needs to see at a
                // glance - shown prominently right under the shop name.
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    AppBadge(
                      label: 'Verification: ${shop.verificationStatus}',
                      tone: shop.verificationStatus == 'Verified'
                          ? BadgeTone.success
                          : BadgeTone.warning,
                    ),
                    AppBadge(
                      label: 'Listing: ${shop.listingStatus}',
                      tone: shop.listingStatus == 'Active' ? BadgeTone.success : BadgeTone.warning,
                    ),
                    AppBadge(label: 'Commission ${shop.commissionRate.toStringAsFixed(0)}%', tone: BadgeTone.denim),
                  ],
                ),

                if (!isOrderable) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.marigold100,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      shop.verificationStatus != 'Verified'
                          ? "Your shop isn't visible to customers yet — waiting on admin verification."
                          : "Verified! Waiting on your listing fee to be activated by an admin.",
                      style: const TextStyle(fontSize: 13, color: AppColors.ink),
                    ),
                  ),
                ],

                const SizedBox(height: 20),
                ordersAsync.when(
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (_, __) => const SizedBox.shrink(),
                  data: (orders) {
                    final pending = orders.where((o) => o.orderStatus == OrderStatus.pending).length;
                    final active = orders
                        .where((o) => ![
                              OrderStatus.completed,
                              OrderStatus.cancelled,
                              OrderStatus.rejected,
                            ].contains(o.orderStatus))
                        .length;
                    final completed =
                        orders.where((o) => o.orderStatus == OrderStatus.completed).length;

                    return Row(
                      children: [
                        Expanded(child: _StatTile(label: 'New', value: '$pending')),
                        const SizedBox(width: 10),
                        Expanded(child: _StatTile(label: 'In progress', value: '$active')),
                        const SizedBox(width: 10),
                        Expanded(child: _StatTile(label: 'Completed', value: '$completed')),
                      ],
                    );
                  },
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _StatTile extends StatelessWidget {
  final String label;
  final String value;
  const _StatTile({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: const TextStyle(fontSize: 11, color: AppColors.inkSoft, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 4),
            Text(value, style: Theme.of(context).textTheme.headlineMedium),
          ],
        ),
      ),
    );
  }
}

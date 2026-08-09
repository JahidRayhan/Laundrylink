import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/shop_owner_provider.dart';
import 'shop_registration_screen.dart';
import 'shop_owner_shell.dart';

class ShopOwnerGate extends ConsumerWidget {
  const ShopOwnerGate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final shopAsync = ref.watch(myShopProvider);

    return shopAsync.when(
      loading: () => const Scaffold(body: Center(child: CircularProgressIndicator())),
      error: (err, _) => Scaffold(
        body: Center(child: Text('Something went wrong.\n$err')),
      ),
      data: (shop) {
        if (shop == null) {
          return const ShopRegistrationScreen();
        }
        return const ShopOwnerShell();
      },
    );
  }
}

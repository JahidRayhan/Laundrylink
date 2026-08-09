import 'package:flutter/material.dart';
import 'shop_overview_screen.dart';
import 'shop_services_screen.dart';
import 'shop_orders_screen.dart';
import 'shop_owner_profile_screen.dart';

class ShopOwnerShell extends StatefulWidget {
  const ShopOwnerShell({super.key});

  @override
  State<ShopOwnerShell> createState() => _ShopOwnerShellState();
}

class _ShopOwnerShellState extends State<ShopOwnerShell> {
  int _index = 0;

  final _screens = const [
    ShopOverviewScreen(),
    ShopServicesScreen(),
    ShopOrdersScreen(),
    ShopOwnerProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(index: _index, children: _screens),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _index,
        onTap: (i) => setState(() => _index = i),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.storefront_outlined), label: 'Overview'),
          BottomNavigationBarItem(icon: Icon(Icons.dry_cleaning_outlined), label: 'Services'),
          BottomNavigationBarItem(icon: Icon(Icons.receipt_long_outlined), label: 'Orders'),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), label: 'Profile'),
        ],
      ),
    );
  }
}

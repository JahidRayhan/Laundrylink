import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/theme.dart';
import 'providers/auth_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/customer/customer_shell.dart';
import 'screens/partner/partner_gate.dart';
import 'screens/shop_owner/shop_owner_gate.dart';

class LaundryLinkApp extends StatelessWidget {
  const LaundryLinkApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'LaundryLink',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      home: const AuthGate(),
    );
  }
}

/// Watches auth state and shows the right top-level screen:
/// - unknown: brief splash while restoring a saved session
/// - unauthenticated: Login
/// - authenticated: role-appropriate shell (Customer, Shop Owner, or
///   Delivery Partner all get a mobile experience). Admin and Super Admin
///   are web-dashboard-only per the SRS's scope split - that's deliberately
///   desk-based operational work, not something done from a phone.
class AuthGate extends ConsumerWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);

    switch (authState.status) {
      case AuthStatus.unknown:
        return const _SplashScreen();
      case AuthStatus.unauthenticated:
        return const LoginScreen();
      case AuthStatus.authenticated:
        final user = authState.user!;
        if (user.isCustomer) return const CustomerShell();
        if (user.role == 'shop_owner') return const ShopOwnerGate();
        if (user.isDeliveryPartner) return const PartnerGate();
        return _UnsupportedRoleScreen(role: user.role);
    }
  }
}

class _SplashScreen extends StatelessWidget {
  const _SplashScreen();

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'LaundryLink',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w700,
                color: AppColors.denim600,
              ),
            ),
            SizedBox(height: 16),
            CircularProgressIndicator(),
          ],
        ),
      ),
    );
  }
}

class _UnsupportedRoleScreen extends ConsumerWidget {
  final String role;
  const _UnsupportedRoleScreen({required this.role});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.info_outline, size: 40, color: AppColors.denim500),
              const SizedBox(height: 16),
              Text(
                'This account type (${role.replaceAll('_', ' ')}) uses the LaundryLink '
                'web dashboard instead of the mobile app.',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 20),
              OutlinedButton(
                onPressed: () => ref.read(authProvider.notifier).logout(),
                child: const Text('Log out'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

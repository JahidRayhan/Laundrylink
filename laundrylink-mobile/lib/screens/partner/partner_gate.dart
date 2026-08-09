import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme.dart';
import '../../providers/auth_provider.dart';
import '../../providers/partner_provider.dart';
import '../../widgets/app_badge.dart';
import 'partner_onboarding_screen.dart';
import 'partner_shell.dart';

class PartnerGate extends ConsumerWidget {
  const PartnerGate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profileAsync = ref.watch(partnerProfileProvider);

    return profileAsync.when(
      loading: () => const Scaffold(body: Center(child: CircularProgressIndicator())),
      error: (err, _) => Scaffold(
        body: Center(child: Text('Something went wrong.\n$err')),
      ),
      data: (partner) {
        if (partner == null) {
          return const PartnerOnboardingScreen();
        }
        if (!partner.isVerified) {
          return _PendingVerificationScreen(status: partner.verificationStatus);
        }
        return const PartnerShell();
      },
    );
  }
}

class _PendingVerificationScreen extends ConsumerWidget {
  final String status;
  const _PendingVerificationScreen({required this.status});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wasRejected = status == 'Rejected';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Verification'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
            onPressed: () => ref.read(authProvider.notifier).logout(),
          ),
        ],
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                wasRejected ? Icons.error_outline : Icons.hourglass_top,
                size: 48,
                color: wasRejected ? AppColors.danger : AppColors.marigold400,
              ),
              const SizedBox(height: 16),
              AppBadge(
                label: 'Status: $status',
                tone: wasRejected ? BadgeTone.danger : BadgeTone.warning,
              ),
              const SizedBox(height: 16),
              Text(
                wasRejected ? "Your verification wasn't approved." : "You're all set, almost.",
                style: Theme.of(context).textTheme.titleLarge,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(
                wasRejected
                    ? "Contact support for details on what needs to be corrected."
                    : "An admin is reviewing your documents. You'll be able to accept "
                        "deliveries once you're verified.",
                style: Theme.of(context).textTheme.bodyMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              OutlinedButton(
                onPressed: () => ref.invalidate(partnerProfileProvider),
                child: const Text('Check status'),
              ),
              if (!wasRejected) ...[
                const SizedBox(height: 16),
                Text(
                  "Want to use LaundryLink as a customer or shop owner in the "
                  "meantime? Log out and sign up with a different email — "
                  "each account is tied to one role.",
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12),
                  textAlign: TextAlign.center,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

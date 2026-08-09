import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme.dart';
import '../../providers/notification_provider.dart';

String _timeAgo(DateTime dt) {
  final diff = DateTime.now().difference(dt);
  if (diff.inMinutes < 1) return 'just now';
  if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
  if (diff.inHours < 24) return '${diff.inHours}h ago';
  return '${diff.inDays}d ago';
}

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notificationsAsync = ref.watch(notificationsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: notificationsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load notifications.\n$err')),
        data: (notifications) {
          if (notifications.isEmpty) {
            return const Center(child: Text('Nothing here yet.'));
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(notificationsProvider),
            child: ListView.separated(
              itemCount: notifications.length,
              separatorBuilder: (_, __) => const Divider(height: 1),
              itemBuilder: (context, i) {
                final n = notifications[i];
                return ListTile(
                  tileColor: n.isRead ? null : AppColors.denim50.withOpacity(0.5),
                  leading: Icon(
                    n.isRead ? Icons.notifications_none : Icons.notifications,
                    color: n.isRead ? AppColors.inkSoft : AppColors.marigold400,
                  ),
                  title: Text(n.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                  subtitle: Text(n.message),
                  trailing: Text(_timeAgo(n.createdAt), style: const TextStyle(fontSize: 11, color: AppColors.inkSoft)),
                  onTap: n.isRead
                      ? null
                      : () async {
                          await markNotificationRead(n.id);
                          ref.invalidate(notificationsProvider);
                        },
                );
              },
            ),
          );
        },
      ),
    );
  }
}

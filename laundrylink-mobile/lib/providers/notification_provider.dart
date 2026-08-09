import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../models/notification.dart';

final notificationsProvider = FutureProvider.autoDispose<List<AppNotification>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/notifications',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  return data.map((e) => AppNotification.fromJson(e as Map<String, dynamic>)).toList();
});

Future<void> markNotificationRead(String id) {
  return ApiClient.instance.put<void>('/notifications/$id/read');
}

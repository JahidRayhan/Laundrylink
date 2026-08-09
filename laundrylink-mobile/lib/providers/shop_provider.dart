import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../models/shop.dart';
import '../models/service.dart';

/// Search query the customer has typed on the Home screen. Kept as simple
/// state (not debounced server-side) since shop counts are small at
/// prototype scale.
final shopSearchQueryProvider = StateProvider<String>((ref) => '');

final shopListProvider = FutureProvider.autoDispose<List<Shop>>((ref) async {
  final query = ref.watch(shopSearchQueryProvider);

  final data = await ApiClient.instance.get<List<dynamic>>(
    '/shops',
    query: query.isNotEmpty ? {'search': query} : null,
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );

  return data.map((e) => Shop.fromJson(e as Map<String, dynamic>)).toList();
});

final shopDetailProvider = FutureProvider.autoDispose.family<Shop, String>((ref, shopId) async {
  final data = await ApiClient.instance.get<Map<String, dynamic>>(
    '/shops/$shopId',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
  );
  return Shop.fromJson(data);
});

final shopServicesProvider =
    FutureProvider.autoDispose.family<List<LaundryService>, String>((ref, shopId) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/services/shop/$shopId',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  return data.map((e) => LaundryService.fromJson(e as Map<String, dynamic>)).toList();
});

import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../models/shop.dart';
import '../models/service.dart';
import '../models/order.dart';

/// Null (via ApiException 404) means "hasn't registered a shop yet" - the
/// UI routes to ShopRegistrationScreen in that case, same pattern as
/// partnerProfileProvider for delivery partners.
final myShopProvider = FutureProvider.autoDispose<Shop?>((ref) async {
  try {
    final data = await ApiClient.instance.get<Map<String, dynamic>>(
      '/shops/mine',
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    return Shop.fromJson(data);
  } on ApiException catch (e) {
    if (e.statusCode == 404) return null;
    rethrow;
  }
});

final myShopServicesProvider = FutureProvider.autoDispose<List<LaundryService>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/services/mine',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  return data.map((e) => LaundryService.fromJson(e as Map<String, dynamic>)).toList();
});

final myShopOrdersProvider = FutureProvider.autoDispose<List<Order>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/orders/shop',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  final orders = data.map((e) => Order.fromJson(e as Map<String, dynamic>)).toList();
  orders.sort((a, b) => b.createdAt.compareTo(a.createdAt));
  return orders;
});

class ShopOwnerActions {
  final _api = ApiClient.instance;

  /// UC-2: register the shop. Starts unverified & unlisted until Admin
  /// approves and the listing fee is marked paid.
  Future<Shop> registerShop({
    required String shopName,
    required String address,
    required String phone,
    required String email,
    String? description,
  }) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/shops',
      body: {
        'shopName': shopName,
        'address': address,
        'phone': phone,
        'email': email,
        if (description != null && description.isNotEmpty) 'description': description,
      },
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    return Shop.fromJson(data);
  }

  Future<Shop> updateShop(Map<String, dynamic> fields) async {
    final data = await _api.put<Map<String, dynamic>>(
      '/shops/mine',
      body: fields,
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    return Shop.fromJson(data);
  }

  Future<void> createService({
    required String serviceName,
    required double price,
    String? description,
    int? estimatedTime,
  }) async {
    await _api.post<void>(
      '/services',
      body: {
        'serviceName': serviceName,
        'price': price,
        if (description != null && description.isNotEmpty) 'description': description,
        if (estimatedTime != null) 'estimatedTime': estimatedTime,
      },
    );
  }

  Future<void> updateService(
    String serviceId, {
    String? serviceName,
    double? price,
    String? description,
    int? estimatedTime,
    bool? isActive,
  }) async {
    await _api.put<void>(
      '/services/$serviceId',
      body: {
        if (serviceName != null) 'serviceName': serviceName,
        if (price != null) 'price': price,
        if (description != null) 'description': description,
        if (estimatedTime != null) 'estimatedTime': estimatedTime,
        if (isActive != null) 'isActive': isActive,
      },
    );
  }

  Future<void> deleteService(String serviceId) async {
    await _api.delete<void>('/services/$serviceId');
  }

  /// Mirrors the backend's SHOP_ALLOWED_TRANSITIONS map (order.controller.ts)
  /// so the UI only ever offers actions the API will actually accept.
  Future<void> updateOrderStatus(String orderId, String status) async {
    await _api.put<void>('/orders/$orderId/status', body: {'status': status});
  }
}

final shopOwnerActionsProvider = Provider<ShopOwnerActions>((ref) => ShopOwnerActions());

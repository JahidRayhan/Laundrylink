import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../models/order.dart';

final myOrdersProvider = FutureProvider.autoDispose<List<Order>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/orders/mine',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  final orders = data.map((e) => Order.fromJson(e as Map<String, dynamic>)).toList();
  orders.sort((a, b) => b.createdAt.compareTo(a.createdAt));
  return orders;
});

final orderDetailProvider = FutureProvider.autoDispose.family<Order, String>((ref, orderId) async {
  final data = await ApiClient.instance.get<Map<String, dynamic>>(
    '/orders/$orderId',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
  );
  return Order.fromJson(data);
});

class OrderActions {
  final _api = ApiClient.instance;

  /// UC-4: place a laundry order. Returns the created order (its
  /// deliveryCharge/partnerPayout/commission were computed server-side from
  /// the shop's zone - see order.controller.ts placeOrder).
  Future<Order> placeOrder({
    required String shopId,
    required List<Map<String, dynamic>> items,
    required String pickupAddress,
    required String deliveryAddress,
  }) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/orders',
      body: {
        'shopId': shopId,
        'items': items,
        'pickupAddress': pickupAddress,
        'deliveryAddress': deliveryAddress,
      },
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    return Order.fromJson(data);
  }

  /// BR-7: only cancellable before processing begins - backend enforces this
  /// too, this call will throw ApiException if it's too late.
  Future<void> cancelOrder(String orderId) async {
    await _api.put<void>('/orders/$orderId/cancel');
  }

  /// UC-7: submit a review for a completed order.
  Future<void> submitReview({
    required String orderId,
    int? shopRating,
    int? deliveryRating,
    String? comment,
  }) async {
    await _api.post<void>(
      '/reviews',
      body: {
        'orderId': orderId,
        if (shopRating != null) 'shopRating': shopRating,
        if (deliveryRating != null) 'deliveryRating': deliveryRating,
        if (comment != null && comment.isNotEmpty) 'comment': comment,
      },
    );
  }
}

final orderActionsProvider = Provider<OrderActions>((ref) => OrderActions());

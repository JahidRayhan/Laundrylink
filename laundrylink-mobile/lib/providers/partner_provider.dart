import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../models/delivery_partner.dart';

/// Null result (via ApiException 404) means "not registered as a partner
/// yet" - the UI routes to the onboarding form in that case.
final partnerProfileProvider = FutureProvider.autoDispose<DeliveryPartner?>((ref) async {
  try {
    final data = await ApiClient.instance.get<Map<String, dynamic>>(
      '/delivery-partners/me',
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    return DeliveryPartner.fromJson(data);
  } on ApiException catch (e) {
    if (e.statusCode == 404) return null;
    rethrow;
  }
});

final availableDeliveriesProvider = FutureProvider.autoDispose<List<DeliveryJob>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/delivery-partners/available',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  return data.map((e) => DeliveryJob.fromJson(e as Map<String, dynamic>)).toList();
});

final deliveryHistoryProvider = FutureProvider.autoDispose<List<DeliveryJob>>((ref) async {
  final data = await ApiClient.instance.get<List<dynamic>>(
    '/delivery-partners/history',
    parser: (raw) => (raw as Map<String, dynamic>)['data'] as List<dynamic>,
  );
  return data.map((e) => DeliveryJob.fromJson(e as Map<String, dynamic>)).toList();
});

class PartnerActions {
  final _api = ApiClient.instance;

  /// UC-3: submit verification documents. Expects URLs (e.g. already
  /// uploaded to Cloudinary from the device) rather than raw files - see the
  /// mobile README for why this app doesn't do the upload itself yet.
  Future<void> registerProfile({
    required String fullName,
    required String phone,
    required String email,
    required String nidNumber,
    required String selfieImage,
    required String nidFront,
    required String nidBack,
    String? vehicleType,
  }) async {
    await _api.post<void>(
      '/delivery-partners/register',
      body: {
        'fullName': fullName,
        'phone': phone,
        'email': email,
        'nidNumber': nidNumber,
        'selfieImage': selfieImage,
        'nidFront': nidFront,
        'nidBack': nidBack,
        if (vehicleType != null && vehicleType.isNotEmpty) 'vehicleType': vehicleType,
      },
    );
  }

  Future<void> setAvailability(bool isAvailable) async {
    await _api.put<void>('/delivery-partners/availability', body: {'isAvailable': isAvailable});
  }

  /// FR-27/BR-6: accept a job. Backend rejects this if the partner already
  /// has an active assignment.
  Future<void> acceptDelivery(String deliveryId) async {
    await _api.put<void>('/delivery-partners/$deliveryId/accept');
  }

  Future<void> confirmPickup(String deliveryId) async {
    await _api.put<void>('/delivery-partners/$deliveryId/pickup');
  }

  Future<void> confirmDelivery(String deliveryId) async {
    await _api.put<void>('/delivery-partners/$deliveryId/deliver');
  }

  /// FR-30: GPS location update, sent periodically while a job is active.
  Future<void> updateLocation({
    required String deliveryId,
    required double latitude,
    required double longitude,
  }) async {
    await _api.put<void>(
      '/delivery-partners/location',
      body: {'deliveryId': deliveryId, 'latitude': latitude, 'longitude': longitude},
    );
  }

  /// Final handoff - triggers commission + ledger settlement server-side
  /// (see order.controller.ts completeOrder).
  Future<void> completeOrder(String orderId) async {
    await _api.put<void>('/orders/$orderId/complete');
  }
}

final partnerActionsProvider = Provider<PartnerActions>((ref) => PartnerActions());

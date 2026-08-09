class DeliveryPartner {
  final String id;
  final String userId;
  final String fullName;
  final String phone;
  final String email;
  final String? vehicleType;
  final String verificationStatus;
  final bool isAvailable;
  final double rating;

  DeliveryPartner({
    required this.id,
    required this.userId,
    required this.fullName,
    required this.phone,
    required this.email,
    this.vehicleType,
    required this.verificationStatus,
    this.isAvailable = false,
    this.rating = 0,
  });

  factory DeliveryPartner.fromJson(Map<String, dynamic> json) {
    return DeliveryPartner(
      id: json['_id'].toString(),
      userId: json['userId'].toString(),
      fullName: json['fullName'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String,
      vehicleType: json['vehicleType'] as String?,
      verificationStatus: json['verificationStatus'] as String? ?? 'Pending',
      isAvailable: json['isAvailable'] as bool? ?? false,
      rating: (json['rating'] as num?)?.toDouble() ?? 0,
    );
  }

  bool get isVerified => verificationStatus == 'Verified';
}

/// Represents a Delivery tracking record, optionally with its Order populated
/// (the backend's GET /delivery-partners/available uses .populate('orderId')).
class DeliveryJob {
  final String id;
  final String orderId;
  final String status; // Unassigned | Assigned | PickedUp | Delivered | Failed
  final Map<String, dynamic>? order; // raw populated order data, parsed on demand

  DeliveryJob({
    required this.id,
    required this.orderId,
    required this.status,
    this.order,
  });

  factory DeliveryJob.fromJson(Map<String, dynamic> json) {
    final rawOrderId = json['orderId'];
    // orderId may come back populated (an object) or as a plain id string.
    final bool populated = rawOrderId is Map<String, dynamic>;

    return DeliveryJob(
      id: json['_id'].toString(),
      orderId: populated ? rawOrderId['_id'].toString() : rawOrderId.toString(),
      status: json['status'] as String? ?? 'Unassigned',
      order: populated ? rawOrderId as Map<String, dynamic> : null,
    );
  }
}

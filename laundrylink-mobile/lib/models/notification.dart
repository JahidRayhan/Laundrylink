class Review {
  final String id;
  final String orderId;
  final String shopId;
  final int? shopRating;
  final int? deliveryRating;
  final String? comment;
  final DateTime createdAt;

  Review({
    required this.id,
    required this.orderId,
    required this.shopId,
    this.shopRating,
    this.deliveryRating,
    this.comment,
    required this.createdAt,
  });

  factory Review.fromJson(Map<String, dynamic> json) {
    return Review(
      id: json['_id'].toString(),
      orderId: json['orderId'].toString(),
      shopId: json['shopId'].toString(),
      shopRating: json['shopRating'] as int?,
      deliveryRating: json['deliveryRating'] as int?,
      comment: json['comment'] as String?,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}

class AppNotification {
  final String id;
  final String title;
  final String message;
  final String type;
  final String? relatedOrderId;
  final bool isRead;
  final DateTime createdAt;

  AppNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.type,
    this.relatedOrderId,
    required this.isRead,
    required this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['_id'].toString(),
      title: json['title'] as String,
      message: json['message'] as String,
      type: json['type'] as String? ?? 'System',
      relatedOrderId: json['relatedOrderId']?.toString(),
      isRead: json['isRead'] as bool? ?? false,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}

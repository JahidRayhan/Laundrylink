class LaundryService {
  final String id;
  final String shopId;
  final String serviceName;
  final String? description;
  final double price;
  final int? estimatedTime;
  final bool isActive;

  LaundryService({
    required this.id,
    required this.shopId,
    required this.serviceName,
    this.description,
    required this.price,
    this.estimatedTime,
    this.isActive = true,
  });

  factory LaundryService.fromJson(Map<String, dynamic> json) {
    return LaundryService(
      id: json['_id'].toString(),
      shopId: json['shopId'].toString(),
      serviceName: json['serviceName'] as String,
      description: json['description'] as String?,
      price: (json['price'] as num).toDouble(),
      estimatedTime: json['estimatedTime'] as int?,
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}

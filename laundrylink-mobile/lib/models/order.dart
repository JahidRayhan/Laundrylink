import 'service.dart';

/// Client-side only - represents a service the customer has added to their
/// cart before placing an order. Not persisted to the backend until checkout.
class CartItem {
  final LaundryService service;
  int quantity;

  CartItem({required this.service, this.quantity = 1});

  double get lineTotal => service.price * quantity;
}

class OrderItem {
  final String serviceId;
  final String serviceName;
  final double unitPrice;
  final int quantity;

  OrderItem({
    required this.serviceId,
    required this.serviceName,
    required this.unitPrice,
    required this.quantity,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      serviceId: json['serviceId'].toString(),
      serviceName: json['serviceName'] as String,
      unitPrice: (json['unitPrice'] as num).toDouble(),
      quantity: json['quantity'] as int,
    );
  }

  double get lineTotal => unitPrice * quantity;
  String get lineTotalDisplay => lineTotal.toStringAsFixed(0);
}

/// Mirrors the backend's ORDER_STATUS enum (config/constants.ts).
class OrderStatus {
  static const pending = 'Pending';
  static const shopAccepted = 'Shop Accepted';
  static const pickupAssigned = 'Pickup Assigned';
  static const pickedUp = 'Picked Up';
  static const processing = 'Processing';
  static const readyForDelivery = 'Ready for Delivery';
  static const outForDelivery = 'Out for Delivery';
  static const delivered = 'Delivered';
  static const completed = 'Completed';
  static const cancelled = 'Cancelled';
  static const rejected = 'Rejected';
  static const disputed = 'Disputed';

  static const List<String> lifecycle = [
    pending,
    shopAccepted,
    pickupAssigned,
    pickedUp,
    processing,
    readyForDelivery,
    outForDelivery,
    completed,
  ];

  static const List<String> negativeTerminal = [cancelled, rejected, disputed];
}

class Order {
  final String id;
  final String customerId;
  final String shopId;
  final String? deliveryPartnerId;
  final List<OrderItem> items;
  final String orderStatus;
  final double totalPrice;
  final double deliveryCharge;
  final double grandTotal;
  final double partnerPayout;
  final double commissionAmount;
  final String paymentMethod;
  final String paymentStatus;
  final String pickupAddress;
  final String deliveryAddress;
  final DateTime createdAt;

  Order({
    required this.id,
    required this.customerId,
    required this.shopId,
    this.deliveryPartnerId,
    required this.items,
    required this.orderStatus,
    required this.totalPrice,
    required this.deliveryCharge,
    required this.grandTotal,
    required this.partnerPayout,
    required this.commissionAmount,
    required this.paymentMethod,
    required this.paymentStatus,
    required this.pickupAddress,
    required this.deliveryAddress,
    required this.createdAt,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['_id'].toString(),
      customerId: json['customerId'].toString(),
      shopId: json['shopId'].toString(),
      deliveryPartnerId: json['deliveryPartnerId']?.toString(),
      items: (json['items'] as List<dynamic>? ?? [])
          .map((e) => OrderItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      orderStatus: json['orderStatus'] as String,
      totalPrice: (json['totalPrice'] as num).toDouble(),
      deliveryCharge: (json['deliveryCharge'] as num).toDouble(),
      grandTotal: (json['grandTotal'] as num).toDouble(),
      partnerPayout: (json['partnerPayout'] as num?)?.toDouble() ?? 0,
      commissionAmount: (json['commissionAmount'] as num?)?.toDouble() ?? 0,
      paymentMethod: json['paymentMethod'] as String? ?? 'Cash on Delivery',
      paymentStatus: json['paymentStatus'] as String? ?? 'Unpaid',
      pickupAddress: json['pickupAddress'] as String,
      deliveryAddress: json['deliveryAddress'] as String,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}

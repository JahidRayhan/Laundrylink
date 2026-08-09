class AppUser {
  final String id;
  final String fullName;
  final String email;
  final String? phone;
  final String role; // customer | shop_owner | delivery_partner | admin | super_admin
  final bool isActive;

  AppUser({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
    required this.role,
    this.isActive = true,
  });

  factory AppUser.fromJson(Map<String, dynamic> json) {
    return AppUser(
      id: (json['id'] ?? json['_id']).toString(),
      fullName: json['fullName'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      role: json['role'] as String,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'fullName': fullName,
        'email': email,
        'phone': phone,
        'role': role,
        'isActive': isActive,
      };

  bool get isCustomer => role == 'customer';
  bool get isDeliveryPartner => role == 'delivery_partner';
}

class Shop {
  final String id;
  final String ownerId;
  final String shopName;
  final String? description;
  final String address;
  final String phone;
  final String email;
  final String? logo;
  final String? zoneId;
  final String verificationStatus;
  final String listingStatus;
  final double commissionRate;
  final bool isActive;

  Shop({
    required this.id,
    required this.ownerId,
    required this.shopName,
    this.description,
    required this.address,
    required this.phone,
    required this.email,
    this.logo,
    this.zoneId,
    required this.verificationStatus,
    required this.listingStatus,
    required this.commissionRate,
    this.isActive = true,
  });

  factory Shop.fromJson(Map<String, dynamic> json) {
    return Shop(
      id: json['_id'].toString(),
      ownerId: json['ownerId'].toString(),
      shopName: json['shopName'] as String,
      description: json['description'] as String?,
      address: json['address'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String,
      logo: json['logo'] as String?,
      zoneId: json['zoneId']?.toString(),
      verificationStatus: json['verificationStatus'] as String? ?? 'Pending',
      listingStatus: json['listingStatus'] as String? ?? 'Unpaid',
      commissionRate: (json['commissionRate'] as num?)?.toDouble() ?? 10,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  bool get isOrderable => verificationStatus == 'Verified' && listingStatus == 'Active' && isActive;
}

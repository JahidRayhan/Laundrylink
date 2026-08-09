import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/api_client.dart';
import '../core/secure_storage.dart';
import '../models/user.dart';

enum AuthStatus { unknown, authenticated, unauthenticated }

class AuthState {
  final AuthStatus status;
  final AppUser? user;
  final String? token;

  const AuthState({this.status = AuthStatus.unknown, this.user, this.token});

  AuthState copyWith({AuthStatus? status, AppUser? user, String? token}) {
    return AuthState(
      status: status ?? this.status,
      user: user ?? this.user,
      token: token ?? this.token,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(const AuthState()) {
    _restoreSession();
  }

  final _api = ApiClient.instance;

  Future<void> _restoreSession() async {
    final token = await SecureStorage.instance.getToken();
    final userJson = await SecureStorage.instance.getUserJson();

    if (token != null && userJson != null) {
      try {
        final user = AppUser.fromJson(jsonDecode(userJson) as Map<String, dynamic>);
        state = AuthState(status: AuthStatus.authenticated, user: user, token: token);
        return;
      } catch (_) {
        // Corrupt cached data - fall through to unauthenticated.
      }
    }
    state = const AuthState(status: AuthStatus.unauthenticated);
  }

  Future<void> _persistAndSetState(Map<String, dynamic> data) async {
    final token = data['token'] as String;
    final user = AppUser.fromJson(data['user'] as Map<String, dynamic>);

    await SecureStorage.instance.saveToken(token);
    await SecureStorage.instance.saveUserJson(jsonEncode(user.toJson()));

    state = AuthState(status: AuthStatus.authenticated, user: user, token: token);
  }

  Future<void> login(String email, String password) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/auth/login',
      body: {'email': email, 'password': password},
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    await _persistAndSetState(data);
  }

  /// UC-1: Customer registration.
  Future<void> registerCustomer({
    required String fullName,
    required String email,
    required String phone,
    required String password,
    String? address,
  }) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/auth/register',
      body: {
        'fullName': fullName,
        'email': email,
        'phone': phone,
        'password': password,
        'role': 'customer',
        if (address != null && address.isNotEmpty) 'address': address,
      },
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    await _persistAndSetState(data);
  }

  /// Creates the User account for a delivery partner. The actual partner
  /// profile (NID, selfie, vehicle) is submitted separately via
  /// PartnerNotifier.registerProfile once logged in - matches UC-3's two-step
  /// flow (account, then verification documents).
  Future<void> registerDeliveryPartnerAccount({
    required String fullName,
    required String email,
    required String phone,
    required String password,
  }) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/auth/register',
      body: {
        'fullName': fullName,
        'email': email,
        'phone': phone,
        'password': password,
        'role': 'delivery_partner',
      },
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    await _persistAndSetState(data);
  }

  /// Creates the User account for a shop owner. The actual shop profile
  /// (name, address, verification docs) is submitted separately once logged
  /// in - see ShopOwnerActions.registerShop, mirroring the delivery
  /// partner's two-step account-then-profile flow.
  Future<void> registerShopOwnerAccount({
    required String fullName,
    required String email,
    required String phone,
    required String password,
  }) async {
    final data = await _api.post<Map<String, dynamic>>(
      '/auth/register',
      body: {
        'fullName': fullName,
        'email': email,
        'phone': phone,
        'password': password,
        'role': 'shop_owner',
      },
      parser: (raw) => (raw as Map<String, dynamic>)['data'] as Map<String, dynamic>,
    );
    await _persistAndSetState(data);
  }

  Future<void> logout() async {
    await SecureStorage.instance.clear();
    state = const AuthState(status: AuthStatus.unauthenticated);
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/order.dart';
import '../models/service.dart';
import '../models/shop.dart';

class CartState {
  final Shop? shop;
  final List<CartItem> items;

  const CartState({this.shop, this.items = const []});

  double get subtotal => items.fold(0, (sum, item) => sum + item.lineTotal);
  int get itemCount => items.fold(0, (sum, item) => sum + item.quantity);

  CartState copyWith({Shop? shop, List<CartItem>? items}) {
    return CartState(shop: shop ?? this.shop, items: items ?? this.items);
  }
}

class CartNotifier extends StateNotifier<CartState> {
  CartNotifier() : super(const CartState());

  /// True if adding an item from [shop] would conflict with an existing
  /// cart from a different shop - UI should confirm with the user before
  /// calling addItem in that case (see ShopDetailScreen).
  bool wouldConflict(Shop shop) {
    return state.shop != null && state.shop!.id != shop.id && state.items.isNotEmpty;
  }

  void addItem(Shop shop, LaundryService service) {
    // Switching shops (after user confirmed) clears the old cart first.
    final items = state.shop?.id == shop.id ? List<CartItem>.from(state.items) : <CartItem>[];

    final existingIndex = items.indexWhere((i) => i.service.id == service.id);
    if (existingIndex >= 0) {
      items[existingIndex].quantity += 1;
    } else {
      items.add(CartItem(service: service));
    }

    state = CartState(shop: shop, items: items);
  }

  void updateQuantity(String serviceId, int quantity) {
    if (quantity <= 0) {
      removeItem(serviceId);
      return;
    }
    final items = state.items.map((i) {
      if (i.service.id == serviceId) i.quantity = quantity;
      return i;
    }).toList();
    state = state.copyWith(items: items);
  }

  void removeItem(String serviceId) {
    final items = state.items.where((i) => i.service.id != serviceId).toList();
    state = CartState(shop: items.isEmpty ? null : state.shop, items: items);
  }

  void clear() {
    state = const CartState();
  }
}

final cartProvider = StateNotifierProvider<CartNotifier, CartState>((ref) => CartNotifier());

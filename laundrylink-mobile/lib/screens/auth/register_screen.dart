import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/theme.dart';
import '../../providers/auth_provider.dart';

enum _SignupRole { customer, shopOwner, deliveryPartner }

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _addressController = TextEditingController();

  _SignupRole _role = _SignupRole.customer;
  bool _loading = false;
  String? _error;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      switch (_role) {
        case _SignupRole.customer:
          await ref.read(authProvider.notifier).registerCustomer(
                fullName: _nameController.text.trim(),
                email: _emailController.text.trim(),
                phone: _phoneController.text.trim(),
                password: _passwordController.text,
                address: _addressController.text.trim(),
              );
          break;
        case _SignupRole.shopOwner:
          // Creates the account only; the shop profile itself is created on
          // the next screen once logged in - see ShopRegistrationScreen.
          await ref.read(authProvider.notifier).registerShopOwnerAccount(
                fullName: _nameController.text.trim(),
                email: _emailController.text.trim(),
                phone: _phoneController.text.trim(),
                password: _passwordController.text,
              );
          break;
        case _SignupRole.deliveryPartner:
          // Creates the account only; the partner profile (NID, selfie,
          // etc.) is collected on the next screen once logged in - see
          // PartnerOnboardingScreen.
          await ref.read(authProvider.notifier).registerDeliveryPartnerAccount(
                fullName: _nameController.text.trim(),
                email: _emailController.text.trim(),
                phone: _phoneController.text.trim(),
                password: _passwordController.text,
              );
          break;
      }

      // BUG FIX: this screen was pushed on top of the login screen via
      // Navigator.push. authProvider's state is now authenticated and
      // AuthGate (underneath, in the first route) has already rebuilt to
      // show the right shell - but this screen is still covering it, so
      // without popping, the user is stuck staring at the same filled-in
      // form. A second tap then correctly fails with "already exists"
      // because the account WAS created. Popping to the first route reveals
      // the now-authenticated content immediately, as intended.
      if (mounted) {
        Navigator.of(context).popUntil((route) => route.isFirst);
      }
    } on ApiException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create account')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('I want to sign up as', style: Theme.of(context).textTheme.bodyMedium),
                const SizedBox(height: 8),
                SegmentedButton<_SignupRole>(
                  segments: const [
                    ButtonSegment(
                      value: _SignupRole.customer,
                      label: Text('Customer'),
                      icon: Icon(Icons.person_outline),
                    ),
                    ButtonSegment(
                      value: _SignupRole.shopOwner,
                      label: Text('Shop Owner'),
                      icon: Icon(Icons.storefront_outlined),
                    ),
                    ButtonSegment(
                      value: _SignupRole.deliveryPartner,
                      label: Text('Delivery Partner'),
                      icon: Icon(Icons.two_wheeler_outlined),
                    ),
                  ],
                  selected: {_role},
                  onSelectionChanged: (s) => setState(() => _role = s.first),
                  showSelectedIcon: false,
                ),
                const SizedBox(height: 20),
                TextFormField(
                  controller: _nameController,
                  decoration: InputDecoration(
                    labelText: _role == _SignupRole.shopOwner ? 'Your full name' : 'Full name',
                  ),
                  validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                ),
                const SizedBox(height: 14),
                TextFormField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Email'),
                  validator: (v) =>
                      (v == null || !v.contains('@')) ? 'Enter a valid email' : null,
                ),
                const SizedBox(height: 14),
                TextFormField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(labelText: 'Phone'),
                  validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                ),
                if (_role == _SignupRole.customer) ...[
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _addressController,
                    decoration: const InputDecoration(labelText: 'Address (optional)'),
                  ),
                ],
                const SizedBox(height: 14),
                TextFormField(
                  controller: _passwordController,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Password'),
                  validator: (v) => (v == null || v.length < 6)
                      ? 'At least 6 characters'
                      : null,
                ),
                if (_error != null) ...[
                  const SizedBox(height: 12),
                  Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13)),
                ],
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: _loading ? null : _submit,
                  child: _loading
                      ? const SizedBox(
                          height: 18,
                          width: 18,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Create account'),
                ),
                if (_role == _SignupRole.deliveryPartner) ...[
                  const SizedBox(height: 12),
                  Text(
                    "After signing up you'll submit your NID and photo for verification "
                    "before you can accept deliveries.",
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12),
                    textAlign: TextAlign.center,
                  ),
                ],
                if (_role == _SignupRole.shopOwner) ...[
                  const SizedBox(height: 12),
                  Text(
                    "After signing up you'll register your shop's details, then wait "
                    "for admin verification before you can receive orders.",
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontSize: 12),
                    textAlign: TextAlign.center,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

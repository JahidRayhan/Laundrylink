import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/constants.dart';
import '../../core/theme.dart';
import '../../models/service.dart';
import '../../providers/shop_owner_provider.dart';
import '../../widgets/app_badge.dart';

class ShopServicesScreen extends ConsumerWidget {
  const ShopServicesScreen({super.key});

  void _openForm(BuildContext context, WidgetRef ref, {LaundryService? existing}) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (_) => _ServiceFormSheet(existing: existing),
    );
  }

  Future<void> _delete(BuildContext context, WidgetRef ref, LaundryService service) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Remove this service?'),
        content: Text(service.serviceName),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Remove', style: TextStyle(color: AppColors.danger)),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    try {
      await ref.read(shopOwnerActionsProvider).deleteService(service.id);
      ref.invalidate(myShopServicesProvider);
    } on ApiException catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final servicesAsync = ref.watch(myShopServicesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Services'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () => _openForm(context, ref),
          ),
        ],
      ),
      body: servicesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Could not load services.\n$err')),
        data: (services) {
          if (services.isEmpty) {
            return const Center(
              child: Text('No services yet. Tap + to add your first one.'),
            );
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(myShopServicesProvider),
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: services.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, i) {
                final s = services[i];
                return Card(
                  child: ListTile(
                    title: Text(s.serviceName),
                    subtitle: Text(
                      '${AppConfig.currencySymbol}${s.price.toStringAsFixed(0)}'
                      '${s.estimatedTime != null ? " · ~${s.estimatedTime}h" : ""}',
                    ),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        AppBadge(
                          label: s.isActive ? 'Active' : 'Inactive',
                          tone: s.isActive ? BadgeTone.success : BadgeTone.neutral,
                        ),
                        IconButton(
                          icon: const Icon(Icons.more_vert, size: 20),
                          onPressed: () => showModalBottomSheet(
                            context: context,
                            builder: (_) => SafeArea(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  ListTile(
                                    leading: const Icon(Icons.edit_outlined),
                                    title: const Text('Edit'),
                                    onTap: () {
                                      Navigator.pop(context);
                                      _openForm(context, ref, existing: s);
                                    },
                                  ),
                                  ListTile(
                                    leading: const Icon(Icons.delete_outline, color: AppColors.danger),
                                    title: const Text('Remove', style: TextStyle(color: AppColors.danger)),
                                    onTap: () {
                                      Navigator.pop(context);
                                      _delete(context, ref, s);
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}

class _ServiceFormSheet extends ConsumerStatefulWidget {
  final LaundryService? existing;
  const _ServiceFormSheet({this.existing});

  @override
  ConsumerState<_ServiceFormSheet> createState() => _ServiceFormSheetState();
}

class _ServiceFormSheetState extends ConsumerState<_ServiceFormSheet> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nameController;
  late final TextEditingController _priceController;
  late final TextEditingController _descController;
  late final TextEditingController _timeController;

  bool _submitting = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    final e = widget.existing;
    _nameController = TextEditingController(text: e?.serviceName ?? '');
    _priceController = TextEditingController(text: e?.price.toStringAsFixed(0) ?? '');
    _descController = TextEditingController(text: e?.description ?? '');
    _timeController = TextEditingController(text: e?.estimatedTime?.toString() ?? '');
  }

  @override
  void dispose() {
    _nameController.dispose();
    _priceController.dispose();
    _descController.dispose();
    _timeController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _submitting = true;
      _error = null;
    });
    try {
      final actions = ref.read(shopOwnerActionsProvider);
      if (widget.existing != null) {
        await actions.updateService(
          widget.existing!.id,
          serviceName: _nameController.text.trim(),
          price: double.parse(_priceController.text),
          description: _descController.text.trim(),
          estimatedTime: _timeController.text.isNotEmpty ? int.tryParse(_timeController.text) : null,
        );
      } else {
        await actions.createService(
          serviceName: _nameController.text.trim(),
          price: double.parse(_priceController.text),
          description: _descController.text.trim(),
          estimatedTime: _timeController.text.isNotEmpty ? int.tryParse(_timeController.text) : null,
        );
      }
      ref.invalidate(myShopServicesProvider);
      if (mounted) Navigator.pop(context);
    } on ApiException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      child: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              widget.existing != null ? 'Edit service' : 'New service',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Service name (e.g. Wash, Iron)'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _priceController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Price'),
              validator: (v) {
                if (v == null || v.isEmpty) return 'Required';
                if (double.tryParse(v) == null) return 'Enter a valid number';
                return null;
              },
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _timeController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Est. time (hours, optional)'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _descController,
              decoration: const InputDecoration(labelText: 'Description (optional)'),
            ),
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13)),
            ],
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _submitting ? null : _submit,
              child: _submitting
                  ? const SizedBox(
                      height: 18,
                      width: 18,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Text('Save'),
            ),
          ],
        ),
      ),
    );
  }
}

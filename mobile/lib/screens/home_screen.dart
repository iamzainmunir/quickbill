import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../services/settings_service.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

import '../constants/currencies.dart';
import '../models/invoice.dart';
import '../services/api_service.dart';
import 'settings_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, this.onThemeChanged});

  final void Function(ThemeMode mode)? onThemeChanged;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  // Use 10.0.2.2:4000 for Android emulator; set via --dart-define=API_URL=... for production
  final _api = ApiService(
    baseUrl: const String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:4000'),
  );
  final _formKey = GlobalKey<FormState>();
  final _customerName = TextEditingController();
  final _customerEmail = TextEditingController();
  final _customerPhone = TextEditingController();
  final _notes = TextEditingController();
  final _dueDate = TextEditingController();

  final List<_ItemRow> _items = [_ItemRow(description: '', quantity: 1, rate: 0)];
  String _currency = 'PKR';
  String _countryCode = 'PK';
  bool _loading = false;
  String? _error;
  GenerateInvoiceResponse? _result;
  final _settingsService = SettingsService();

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    final s = await _settingsService.load();
    if (mounted) {
      setState(() {
        _currency = s.currency;
        _countryCode = s.countryCode;
      });
    }
  }

  @override
  void dispose() {
    _customerName.dispose();
    _customerEmail.dispose();
    _customerPhone.dispose();
    _notes.dispose();
    _dueDate.dispose();
    for (final c in _items) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _generate() async {
    _error = null;
    _result = null;
    if (!_formKey.currentState!.validate()) return;
    final settings = await _settingsService.load();
    final payload = InvoicePayload(
      customerName: _customerName.text.trim(),
      customerEmail: _customerEmail.text.trim().isEmpty ? null : _customerEmail.text.trim(),
      customerPhone: _customerPhone.text.trim().isEmpty ? null : _customerPhone.text.trim(),
      items: _items
          .map((r) => InvoiceItem(
                description: r.description.text.trim().isEmpty ? 'Item' : r.description.text.trim(),
                quantity: r.quantity,
                rate: r.rate,
                amount: r.quantity * r.rate,
              ))
          .toList(),
      currency: _currency,
      dueDate: _dueDate.text.trim().isEmpty ? null : _dueDate.text.trim(),
      notes: _notes.text.trim().isEmpty ? null : _notes.text.trim(),
      companyName: settings.companyName.isEmpty ? null : settings.companyName,
      companyLogoBase64: settings.companyLogoBase64,
      removeWatermark: settings.removeWatermark,
      pdfFormat: settings.pdfFormat,
    );
    setState(() => _loading = true);
    try {
      final res = await _api.generateInvoice(payload);
      setState(() {
        _result = res;
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  Future<void> _downloadPdf() async {
    if (_result == null) return;
    final dir = await getApplicationDocumentsDirectory();
    final file = File('${dir.path}/invoice-${_result!.invoiceNumber}.pdf');
    await file.writeAsBytes(base64Decode(_result!.pdfBase64));
    if (mounted) {
      await Share.shareXFiles(
        [XFile(file.path)],
        subject: 'Invoice ${_result!.invoiceNumber}',
        text: 'Invoice from QuickBill',
      );
    }
  }

  Future<void> _copyWhatsApp(BuildContext context) async {
    if (_result == null) return;
    await Clipboard.setData(ClipboardData(text: _result!.whatsappSummary));
    if (!context.mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Summary copied to clipboard'), duration: Duration(seconds: 2)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'QuickBill',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                    ),
                    Row(
                      children: [
                        IconButton(
                          onPressed: () async {
                            await Navigator.of(context).push<void>(
                              MaterialPageRoute<void>(
                                builder: (_) => SettingsScreen(onThemeChanged: widget.onThemeChanged),
                              ),
                            );
                            _loadSettings();
                          },
                          icon: const Icon(Icons.settings),
                          tooltip: 'Settings',
                        ),
                        Text(
                          'Create invoices in seconds',
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                color: Theme.of(context).colorScheme.onSurfaceVariant,
                              ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const SizedBox(height: 8),
                      _buildSectionTitle(context, 'Bill to'),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            children: [
                              TextFormField(
                                controller: _customerName,
                                decoration: const InputDecoration(
                                  labelText: 'Customer name *',
                                  hintText: 'Acme Inc.',
                                ),
                                validator: (v) =>
                                    v == null || v.trim().isEmpty ? 'Required' : null,
                              ),
                              const SizedBox(height: 12),
                              TextFormField(
                                controller: _customerEmail,
                                keyboardType: TextInputType.emailAddress,
                                decoration: const InputDecoration(
                                  labelText: 'Email',
                                  hintText: 'billing@acme.com',
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextFormField(
                                controller: _customerPhone,
                                keyboardType: TextInputType.phone,
                                maxLength: phoneMaxDigits[_countryCode] ?? 15,
                                inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                                decoration: InputDecoration(
                                  labelText: 'Phone',
                                  hintText: _countryCode == 'PK' ? '03XXXXXXXXX' : 'Phone number',
                                  counterText: '',
                                ),
                                validator: (v) {
                                  final msg = phoneValidationMessage(v ?? '', _countryCode);
                                  return msg;
                                },
                              ),
                            ],
                          ),
                        ),
                      ),
                      _buildSectionTitle(context, 'Line items'),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            children: [
                              ..._items.asMap().entries.map((e) {
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 12),
                                  child: _ItemRowWidget(
                                    row: e.value,
                                    currency: _currency,
                                    onChanged: () => setState(() {}),
                                    onRemove: _items.length > 1
                                        ? () => setState(() => _items.removeAt(e.key))
                                        : null,
                                  ),
                                );
                              }),
                              Align(
                                alignment: Alignment.centerLeft,
                                child: TextButton.icon(
                                  onPressed: () => setState(() => _items.add(_ItemRow(description: '', quantity: 1, rate: 0))),
                                  icon: const Icon(Icons.add),
                                  label: const Text('Add item'),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      _buildSectionTitle(context, 'Details'),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            children: [
                              DropdownButtonFormField<String>(
                                key: ValueKey(_currency),
                                initialValue: _currency,
                                decoration: const InputDecoration(labelText: 'Currency'),
                                items: currencies
                                    .map((c) => DropdownMenuItem(
                                          value: c['code']!,
                                          child: Text('${c['code']!} (${c['symbol']!})'),
                                        ))
                                    .toList(),
                                onChanged: (v) => setState(() => _currency = v ?? 'PKR'),
                              ),
                              const SizedBox(height: 12),
                              GestureDetector(
                                onTap: () async {
                                  final date = await showDatePicker(
                                    context: context,
                                    initialDate: DateTime.now(),
                                    firstDate: DateTime(2020),
                                    lastDate: DateTime(2030),
                                  );
                                  if (date != null && mounted) {
                                    setState(() => _dueDate.text = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}');
                                  }
                                },
                                child: AbsorbPointer(
                                  child: TextFormField(
                                    controller: _dueDate,
                                    decoration: const InputDecoration(
                                      labelText: 'Due date',
                                      hintText: 'Tap to pick date',
                                      suffixIcon: Icon(Icons.calendar_today, size: 20),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextFormField(
                                controller: _notes,
                                maxLines: 2,
                                decoration: const InputDecoration(
                                  labelText: 'Notes',
                                  hintText: 'Payment terms, bank details...',
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      if (_error != null)
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Material(
                            color: Theme.of(context).colorScheme.errorContainer,
                            borderRadius: BorderRadius.circular(12),
                            child: Padding(
                              padding: const EdgeInsets.all(12),
                              child: Text(
                                _error!,
                                style: TextStyle(color: Theme.of(context).colorScheme.onErrorContainer),
                              ),
                            ),
                          ),
                        ),
                      const SizedBox(height: 24),
                      FilledButton(
                        onPressed: _loading ? null : _generate,
                        child: Text(_loading ? 'Generating…' : 'Generate invoice'),
                      ),
                      const SizedBox(height: 24),
                      if (_result != null) _buildResultCard(context),
                      const SizedBox(height: 40),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionTitle(BuildContext context, String title) {
    return Padding(
      padding: const EdgeInsets.only(top: 16, bottom: 8),
      child: Text(
        title,
        style: Theme.of(context).textTheme.titleSmall?.copyWith(
              color: Theme.of(context).colorScheme.primary,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }

  Widget _buildResultCard(BuildContext context) {
    final r = _result!;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'Invoice #${r.invoiceNumber}',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
            ),
            const SizedBox(height: 16),
            FilledButton.icon(
              onPressed: _downloadPdf,
              icon: const Icon(Icons.download),
              label: const Text('Share / Save PDF'),
            ),
            const SizedBox(height: 8),
            OutlinedButton.icon(
              onPressed: () => _copyWhatsApp(context),
              icon: const Icon(Icons.copy),
              label: const Text('Copy summary'),
            ),
            const SizedBox(height: 16),
            Text(
              'WhatsApp summary',
              style: Theme.of(context).textTheme.labelMedium,
            ),
            const SizedBox(height: 4),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
                borderRadius: BorderRadius.circular(12),
              ),
              child: SelectableText(
                r.whatsappSummary,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ItemRow {
  final description = TextEditingController();
  int quantity;
  double rate;

  _ItemRow({required String description, required this.quantity, required this.rate});

  void dispose() {
    description.dispose();
  }
}

class _ItemRowWidget extends StatelessWidget {
  const _ItemRowWidget({
    required this.row,
    required this.currency,
    this.onChanged,
    this.onRemove,
  });

  final _ItemRow row;
  final String currency;
  final VoidCallback? onChanged;
  final VoidCallback? onRemove;

  @override
  Widget build(BuildContext context) {
    final amount = row.quantity * row.rate;
    final amountStr = '${currencySymbol(currency)} ${amount.toStringAsFixed(currency == 'USD' ? 2 : 0)}';
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          flex: 3,
          child: TextFormField(
            controller: row.description,
            decoration: const InputDecoration(hintText: 'Description'),
          ),
        ),
        const SizedBox(width: 8),
        SizedBox(
          width: 56,
          child: TextFormField(
            initialValue: '${row.quantity}',
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(hintText: 'Qty'),
            onChanged: (v) {
              row.quantity = int.tryParse(v) ?? 0;
              onChanged?.call();
            },
          ),
        ),
        const SizedBox(width: 8),
        SizedBox(
          width: 72,
          child: TextFormField(
            initialValue: row.rate == 0 ? '' : '${row.rate}',
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: const InputDecoration(hintText: 'Rate'),
            onChanged: (v) {
              row.rate = double.tryParse(v) ?? 0;
              onChanged?.call();
            },
          ),
        ),
        const SizedBox(width: 8),
        Padding(
          padding: const EdgeInsets.only(top: 14),
          child: Text(amountStr, style: Theme.of(context).textTheme.bodySmall),
        ),
        if (onRemove != null)
          IconButton(
            onPressed: onRemove,
            icon: const Icon(Icons.remove_circle_outline),
          ),
      ],
    );
  }
}

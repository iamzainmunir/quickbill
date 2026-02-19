import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../constants/currencies.dart';
import '../constants/pdf_formats.dart';
import '../services/settings_service.dart';
import '../widgets/format_preview_card.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key, this.onThemeChanged});

  final void Function(ThemeMode mode)? onThemeChanged;

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _settingsService = SettingsService();
  AppSettings _draft = const AppSettings();
  bool _loading = true;
  bool _saved = false;
  late TextEditingController _companyNameController;
  late TextEditingController _companyEmailController;

  @override
  void initState() {
    super.initState();
    _companyNameController = TextEditingController();
    _companyEmailController = TextEditingController();
    _load();
  }

  @override
  void dispose() {
    _companyNameController.dispose();
    _companyEmailController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final s = await _settingsService.load();
    if (mounted) {
      _draft = s;
      _companyNameController.text = s.companyName;
      _companyEmailController.text = s.companyEmail;
      setState(() => _loading = false);
    }
  }

  void _updateDraft(AppSettings s) {
    setState(() => _draft = s);
    _companyNameController.text = s.companyName;
    _companyEmailController.text = s.companyEmail;
  }

  Future<void> _save() async {
    await _settingsService.save(_draft);
    widget.onThemeChanged?.call(
      switch (_draft.themePreference) {
        ThemePreference.light => ThemeMode.light,
        ThemePreference.dark => ThemeMode.dark,
        ThemePreference.system => ThemeMode.system,
      },
    );
    setState(() {
      _saved = true;
    });
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) setState(() => _saved = false);
    });
  }

  Future<void> _pickLogo() async {
    final picker = ImagePicker();
    final x = await picker.pickImage(source: ImageSource.gallery, maxWidth: 400, maxHeight: 400, imageQuality: 85);
    if (x != null && mounted) {
      final bytes = await x.readAsBytes();
      final base64 = base64Encode(bytes);
      _updateDraft(AppSettings(
        countryCode: _draft.countryCode,
        currency: _draft.currency,
        companyName: _draft.companyName,
        companyEmail: _draft.companyEmail,
        removeWatermark: _draft.removeWatermark,
        pdfFormat: _draft.pdfFormat,
        companyLogoBase64: base64,
        themePreference: _draft.themePreference,
      ));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _sectionTitle('Appearance'),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Theme'),
                          const SizedBox(height: 12),
                          SegmentedButton<ThemePreference>(
                            segments: const [
                              ButtonSegment(value: ThemePreference.light, label: Text('Light'), icon: Icon(Icons.light_mode)),
                              ButtonSegment(value: ThemePreference.dark, label: Text('Dark'), icon: Icon(Icons.dark_mode)),
                              ButtonSegment(value: ThemePreference.system, label: Text('System'), icon: Icon(Icons.brightness_auto)),
                            ],
                            selected: {_draft.themePreference},
                            onSelectionChanged: (Set<ThemePreference> selected) {
                              _updateDraft(AppSettings(
                                countryCode: _draft.countryCode,
                                currency: _draft.currency,
                                companyName: _draft.companyName,
                                companyEmail: _draft.companyEmail,
                                removeWatermark: _draft.removeWatermark,
                                pdfFormat: _draft.pdfFormat,
                                companyLogoBase64: _draft.companyLogoBase64,
                                themePreference: selected.first,
                              ));
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                  _sectionTitle('Location & Currency'),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          DropdownButtonFormField<String>(
                            key: ValueKey('country_${_draft.countryCode}'),
                            initialValue: _draft.countryCode,
                            decoration: const InputDecoration(labelText: 'Country'),
                            items: countries
                                .map((c) => DropdownMenuItem(
                                      value: c['code']!,
                                      child: Text('${c['name']!} (${c['currency']!})'),
                                    ))
                                .toList(),
                            onChanged: (v) {
                              if (v != null) {
                                final c = countries.firstWhere((x) => x['code'] == v);
                                _updateDraft(AppSettings(
                                  countryCode: v,
                                  currency: c['currency'] ?? 'PKR',
                                  companyName: _draft.companyName,
                                  companyEmail: _draft.companyEmail,
                                  removeWatermark: _draft.removeWatermark,
                                  pdfFormat: _draft.pdfFormat,
                                  companyLogoBase64: _draft.companyLogoBase64,
                                  themePreference: _draft.themePreference,
                                ));
                              }
                            },
                          ),
                          const SizedBox(height: 12),
                          DropdownButtonFormField<String>(
                            key: ValueKey('currency_${_draft.currency}'),
                            initialValue: _draft.currency,
                            decoration: const InputDecoration(labelText: 'Currency'),
                            items: currencies
                                .map((c) => DropdownMenuItem(
                                      value: c['code']!,
                                      child: Text('${c['code']!} (${c['symbol']!})'),
                                    ))
                                .toList(),
                            onChanged: (v) {
                              if (v != null) {
                                _updateDraft(AppSettings(
                                  countryCode: _draft.countryCode,
                                  currency: v,
                                  companyName: _draft.companyName,
                                  companyEmail: _draft.companyEmail,
                                  removeWatermark: _draft.removeWatermark,
                                  pdfFormat: _draft.pdfFormat,
                                  companyLogoBase64: _draft.companyLogoBase64,
                                  themePreference: _draft.themePreference,
                                ));
                              }
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                  _sectionTitle('Company'),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          TextFormField(
                            controller: _companyNameController,
                            decoration: const InputDecoration(
                              labelText: 'Company name',
                              hintText: 'Your Company Name',
                            ),
                            onChanged: (v) => _updateDraft(AppSettings(
                              countryCode: _draft.countryCode,
                              currency: _draft.currency,
                              companyName: v,
                              companyEmail: _companyEmailController.text,
                              removeWatermark: _draft.removeWatermark,
                              pdfFormat: _draft.pdfFormat,
                              companyLogoBase64: _draft.companyLogoBase64,
                              themePreference: _draft.themePreference,
                            )),
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _companyEmailController,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(
                              labelText: 'Company email',
                              hintText: 'billing@company.com',
                            ),
                            onChanged: (v) => _updateDraft(AppSettings(
                              countryCode: _draft.countryCode,
                              currency: _draft.currency,
                              companyName: _companyNameController.text,
                              companyEmail: v,
                              removeWatermark: _draft.removeWatermark,
                              pdfFormat: _draft.pdfFormat,
                              companyLogoBase64: _draft.companyLogoBase64,
                              themePreference: _draft.themePreference,
                            )),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              if (_draft.companyLogoBase64 != null && _draft.companyLogoBase64!.isNotEmpty)
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.memory(
                                    base64Decode(_draft.companyLogoBase64!),
                                    height: 48,
                                    width: 48,
                                    fit: BoxFit.contain,
                                  ),
                                ),
                              if (_draft.companyLogoBase64 != null && _draft.companyLogoBase64!.isNotEmpty)
                                const SizedBox(width: 12),
                              OutlinedButton.icon(
                                onPressed: _pickLogo,
                                icon: const Icon(Icons.image),
                                label: const Text('Pick logo'),
                              ),
                              if (_draft.companyLogoBase64 != null && _draft.companyLogoBase64!.isNotEmpty) ...[
                                const SizedBox(width: 8),
                                TextButton(
                                  onPressed: () => _updateDraft(AppSettings(
                                    countryCode: _draft.countryCode,
                                    currency: _draft.currency,
                                    companyName: _draft.companyName,
                                    companyEmail: _draft.companyEmail,
                                    removeWatermark: _draft.removeWatermark,
                                    pdfFormat: _draft.pdfFormat,
                                    themePreference: _draft.themePreference,
                                  )),
                                  child: const Text('Remove'),
                                ),
                              ],
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  _sectionTitle('PDF Format'),
                  Text(
                    'Select a format. Preview shows how your invoice will look with your company name and logo.',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
                  ),
                  const SizedBox(height: 12),
                  LayoutBuilder(
                    builder: (context, constraints) {
                      final crossAxisCount = constraints.maxWidth > 400 ? 2 : 1;
                      return GridView.count(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        crossAxisCount: crossAxisCount,
                        mainAxisSpacing: 12,
                        crossAxisSpacing: 12,
                        childAspectRatio: 0.85,
                        children: pdfFormats.map((f) {
                          return FormatPreviewCard(
                            formatId: f['id']!,
                            formatName: f['name']!,
                            formatDesc: f['desc']!,
                            isSelected: _draft.pdfFormat == f['id'],
                            companyName: _draft.companyName.isEmpty ? 'QuickBill' : _draft.companyName,
                            hasLogo: _draft.companyLogoBase64 != null && _draft.companyLogoBase64!.isNotEmpty,
                            onTap: () => _updateDraft(AppSettings(
                              countryCode: _draft.countryCode,
                              currency: _draft.currency,
                              companyName: _draft.companyName,
                              companyEmail: _draft.companyEmail,
                              removeWatermark: _draft.removeWatermark,
                              pdfFormat: f['id']!,
                              companyLogoBase64: _draft.companyLogoBase64,
                              themePreference: _draft.themePreference,
                            )),
                          );
                        }).toList(),
                      );
                    },
                  ),
                  const SizedBox(height: 16),
                  SwitchListTile(
                    title: const Text('Remove watermark'),
                    subtitle: const Text('By default "QuickBill" watermark is shown'),
                    value: _draft.removeWatermark,
                    onChanged: (v) => _updateDraft(AppSettings(
                      countryCode: _draft.countryCode,
                      currency: _draft.currency,
                      companyName: _draft.companyName,
                      companyEmail: _draft.companyEmail,
                      removeWatermark: v,
                      pdfFormat: _draft.pdfFormat,
                      companyLogoBase64: _draft.companyLogoBase64,
                      themePreference: _draft.themePreference,
                    )),
                  ),
                  const SizedBox(height: 24),
                  Row(
                    children: [
                      FilledButton(
                        onPressed: _save,
                        child: Text(_saved ? 'Saved!' : 'Save settings'),
                      ),
                      const SizedBox(width: 12),
                      TextButton(
                        onPressed: () => Navigator.of(context).pop(),
                        child: const Text('Back to Invoice'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
    );
  }

  Widget _sectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(top: 20, bottom: 8),
      child: Text(
        title,
        style: Theme.of(context).textTheme.titleSmall?.copyWith(
              color: Theme.of(context).colorScheme.primary,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }
}

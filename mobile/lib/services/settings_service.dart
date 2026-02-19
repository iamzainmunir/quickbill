import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

const _key = 'quickbill_settings';

/// Theme preference: light, dark, or system.
enum ThemePreference { light, dark, system }

class AppSettings {
  final String countryCode;
  final String currency;
  final String companyName;
  final String companyEmail;
  final bool removeWatermark;
  final String pdfFormat;
  final String? companyLogoBase64;
  final ThemePreference themePreference;

  const AppSettings({
    this.countryCode = 'PK',
    this.currency = 'PKR',
    this.companyName = '',
    this.companyEmail = '',
    this.removeWatermark = false,
    this.pdfFormat = 'classic',
    this.companyLogoBase64,
    this.themePreference = ThemePreference.system,
  });

  Map<String, dynamic> toJson() => {
        'countryCode': countryCode,
        'currency': currency,
        'companyName': companyName,
        'companyEmail': companyEmail,
        'removeWatermark': removeWatermark,
        'pdfFormat': pdfFormat,
        if (companyLogoBase64 != null && companyLogoBase64!.isNotEmpty) 'companyLogoBase64': companyLogoBase64,
        'themePreference': themePreference.index,
      };

  factory AppSettings.fromJson(Map<String, dynamic> json) {
    final tp = json['themePreference'];
    ThemePreference themePref = ThemePreference.system;
    if (tp is int && tp >= 0 && tp < ThemePreference.values.length) {
      themePref = ThemePreference.values[tp];
    }
    return AppSettings(
      countryCode: json['countryCode'] as String? ?? 'PK',
      currency: json['currency'] as String? ?? 'PKR',
      companyName: json['companyName'] as String? ?? '',
      companyEmail: json['companyEmail'] as String? ?? '',
      removeWatermark: json['removeWatermark'] as bool? ?? false,
      pdfFormat: json['pdfFormat'] as String? ?? 'classic',
      companyLogoBase64: json['companyLogoBase64'] as String?,
      themePreference: themePref,
    );
  }
}

class SettingsService {
  Future<AppSettings> load() async {
    final prefs = await SharedPreferences.getInstance();
    final s = prefs.getString(_key);
    if (s == null) return const AppSettings();
    try {
      final map = jsonDecode(s) as Map<String, dynamic>?;
      if (map != null) return AppSettings.fromJson(map);
    } catch (_) {}
    return const AppSettings();
  }

  Future<void> save(AppSettings s) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(s.toJson()));
  }
}

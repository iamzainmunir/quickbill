/// Phone validation by country: max digits (user cannot enter more)
const Map<String, int> phoneMaxDigits = {
  'PK': 11,
  'IN': 10,
  'US': 15,
  'AE': 15,
  'SA': 15,
  'GB': 15,
  'DE': 15,
  'FR': 15,
  'AU': 15,
  'CA': 15,
  'SG': 15,
  'MY': 15,
  'BD': 11,
  'LK': 15,
  'EG': 15,
};

/// Phone validation: Pakistan 03XXXXXXXXX (11 digits)
bool validatePhone(String phone, String countryCode) {
  final digits = phone.replaceAll(RegExp(r'\D'), '');
  if (digits.isEmpty) return true;
  final max = phoneMaxDigits[countryCode] ?? 15;
  if (digits.length > max) return false;
  if (countryCode == 'PK') {
    return RegExp(r'^03\d{9}$').hasMatch(phone.replaceAll(RegExp(r'\s'), ''));
  }
  return true;
}

String? phoneValidationMessage(String phone, String countryCode) {
  final digits = phone.replaceAll(RegExp(r'\D'), '');
  if (digits.isEmpty) return null;
  final max = phoneMaxDigits[countryCode] ?? 15;
  if (digits.length < 5 || digits.length > max) return 'Phone must be 5-$max digits';
  if (countryCode == 'PK' && !RegExp(r'^03\d{9}$').hasMatch(phone.replaceAll(RegExp(r'\s'), ''))) {
    return 'Pakistan: use 03XXXXXXXXX (11 digits)';
  }
  return null;
}

const List<Map<String, String>> countries = [
  {'code': 'PK', 'name': 'Pakistan', 'currency': 'PKR'},
  {'code': 'IN', 'name': 'India', 'currency': 'INR'},
  {'code': 'US', 'name': 'United States', 'currency': 'USD'},
  {'code': 'AE', 'name': 'United Arab Emirates', 'currency': 'AED'},
  {'code': 'SA', 'name': 'Saudi Arabia', 'currency': 'SAR'},
  {'code': 'GB', 'name': 'United Kingdom', 'currency': 'GBP'},
  {'code': 'DE', 'name': 'Germany', 'currency': 'EUR'},
  {'code': 'FR', 'name': 'France', 'currency': 'EUR'},
  {'code': 'AU', 'name': 'Australia', 'currency': 'AUD'},
  {'code': 'CA', 'name': 'Canada', 'currency': 'CAD'},
  {'code': 'SG', 'name': 'Singapore', 'currency': 'SGD'},
  {'code': 'MY', 'name': 'Malaysia', 'currency': 'MYR'},
  {'code': 'BD', 'name': 'Bangladesh', 'currency': 'BDT'},
  {'code': 'LK', 'name': 'Sri Lanka', 'currency': 'LKR'},
  {'code': 'EG', 'name': 'Egypt', 'currency': 'EGP'},
];

const List<Map<String, String>> currencies = [
  {'code': 'INR', 'symbol': 'Rs.', 'name': 'Indian Rupee'},
  {'code': 'USD', 'symbol': '\$', 'name': 'US Dollar'},
  {'code': 'PKR', 'symbol': 'Rs.', 'name': 'Pakistani Rupee'},
  {'code': 'AED', 'symbol': 'AED', 'name': 'UAE Dirham'},
  {'code': 'SAR', 'symbol': 'SAR', 'name': 'Saudi Riyal'},
  {'code': 'GBP', 'symbol': 'GBP', 'name': 'British Pound'},
  {'code': 'EUR', 'symbol': 'EUR', 'name': 'Euro'},
  {'code': 'AUD', 'symbol': 'AUD', 'name': 'Australian Dollar'},
  {'code': 'CAD', 'symbol': 'CAD', 'name': 'Canadian Dollar'},
  {'code': 'SGD', 'symbol': 'SGD', 'name': 'Singapore Dollar'},
  {'code': 'MYR', 'symbol': 'MYR', 'name': 'Malaysian Ringgit'},
  {'code': 'BDT', 'symbol': 'BDT', 'name': 'Bangladeshi Taka'},
  {'code': 'LKR', 'symbol': 'LKR', 'name': 'Sri Lankan Rupee'},
  {'code': 'EGP', 'symbol': 'EGP', 'name': 'Egyptian Pound'},
];

String currencySymbol(String code) {
  return currencies.firstWhere(
    (c) => c['code'] == code,
    orElse: () => {'symbol': code, 'code': code, 'name': code},
  )['symbol']!;
}

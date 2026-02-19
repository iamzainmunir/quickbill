import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/invoice.dart';

class ApiService {
  ApiService({String? baseUrl}) : _baseUrl = baseUrl ?? 'http://10.0.2.2:4000' {
    // 10.0.2.2 = Android emulator localhost. Replace with your backend URL for device/production.
  }

  final String _baseUrl;

  Future<GenerateInvoiceResponse> generateInvoice(InvoicePayload payload) async {
    final uri = Uri.parse('$_baseUrl/api/generate-invoice');
    final res = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(payload.toJson()),
    );
    if (res.statusCode != 200) {
      final body = jsonDecode(res.body) as Map<String, dynamic>?;
      throw Exception(body?['error'] ?? 'Failed to generate invoice');
    }
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    return GenerateInvoiceResponse.fromJson(data);
  }
}

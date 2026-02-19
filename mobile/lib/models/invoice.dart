class InvoiceItem {
  final String description;
  final int quantity;
  final double rate;
  final double amount;

  const InvoiceItem({
    required this.description,
    required this.quantity,
    required this.rate,
    required this.amount,
  });

  Map<String, dynamic> toJson() => {
        'description': description,
        'quantity': quantity,
        'rate': rate,
        'amount': amount,
      };
}

class InvoicePayload {
  final String customerName;
  final String? customerEmail;
  final String? customerPhone;
  final List<InvoiceItem> items;
  final String currency;
  final String? dueDate;
  final String? notes;
  final String? companyName;
  final String? companyLogoBase64;
  final bool removeWatermark;
  final String? pdfFormat;

  const InvoicePayload({
    required this.customerName,
    this.customerEmail,
    this.customerPhone,
    required this.items,
    this.currency = 'INR',
    this.dueDate,
    this.notes,
    this.companyName,
    this.companyLogoBase64,
    this.removeWatermark = false,
    this.pdfFormat,
  });

  Map<String, dynamic> toJson() => {
        'customerName': customerName,
        if (customerEmail != null && customerEmail!.isNotEmpty) 'customerEmail': customerEmail,
        if (customerPhone != null && customerPhone!.isNotEmpty) 'customerPhone': customerPhone,
        'items': items.map((e) => e.toJson()).toList(),
        'currency': currency,
        if (dueDate != null && dueDate!.isNotEmpty) 'dueDate': dueDate,
        if (notes != null && notes!.isNotEmpty) 'notes': notes,
        if (companyName != null && companyName!.isNotEmpty) 'companyName': companyName,
        if (companyLogoBase64 != null && companyLogoBase64!.isNotEmpty) 'companyLogoBase64': companyLogoBase64,
        if (removeWatermark) 'removeWatermark': removeWatermark,
        'pdfFormat': pdfFormat ?? 'classic',
      };
}

class GenerateInvoiceResponse {
  final String pdfBase64;
  final String whatsappSummary;
  final String invoiceNumber;

  const GenerateInvoiceResponse({
    required this.pdfBase64,
    required this.whatsappSummary,
    required this.invoiceNumber,
  });

  factory GenerateInvoiceResponse.fromJson(Map<String, dynamic> json) {
    return GenerateInvoiceResponse(
      pdfBase64: json['pdfBase64'] as String,
      whatsappSummary: json['whatsappSummary'] as String,
      invoiceNumber: json['invoiceNumber'] as String,
    );
  }
}

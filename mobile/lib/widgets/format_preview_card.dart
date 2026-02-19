import 'package:flutter/material.dart';
import '../constants/pdf_formats.dart';

class FormatPreviewCard extends StatelessWidget {
  const FormatPreviewCard({
    super.key,
    required this.formatId,
    required this.formatName,
    required this.formatDesc,
    required this.isSelected,
    required this.companyName,
    required this.hasLogo,
    required this.onTap,
  });

  final String formatId;
  final String formatName;
  final String formatDesc;
  final bool isSelected;
  final String companyName;
  final bool hasLogo;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final config = formatHeaderConfig[formatId];
    final showLogo = config?['logo'] ?? false;
    final showName = config?['companyName'] ?? false;
    final primary = Theme.of(context).colorScheme.primary;

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? primary : Theme.of(context).dividerColor,
              width: isSelected ? 2 : 1,
            ),
            boxShadow: isSelected ? [BoxShadow(color: primary.withValues(alpha: 0.3), blurRadius: 8, spreadRadius: 0)] : null,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                height: 96,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(11)),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (showLogo && hasLogo)
                      Container(
                        width: 24,
                        height: 24,
                        decoration: BoxDecoration(
                          color: primary.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    if (showLogo && hasLogo) const SizedBox(height: 4),
                    if (showName)
                      Text(
                        companyName.isEmpty ? 'QuickBill' : companyName,
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      )
                    else if (!showLogo && !showName)
                      Text('Invoice only', style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant)),
                    const SizedBox(height: 4),
                    Text('INV-001', style: Theme.of(context).textTheme.labelSmall),
                    Text('Description · Qty · Rate · Amount', style: Theme.of(context).textTheme.labelSmall?.copyWith(fontSize: 10)),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(formatName, style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600)),
                    const SizedBox(height: 2),
                    Text(formatDesc, style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Per-format: which header elements to show (must match backend FORMAT_HEADER)
const Map<String, Map<String, bool>> formatHeaderConfig = {
  'classic': {'logo': true, 'companyName': true},
  'minimal': {'logo': false, 'companyName': false},
  'modern': {'logo': true, 'companyName': true},
  'professional': {'logo': true, 'companyName': false},
  'elegant': {'logo': false, 'companyName': true},
};

const List<Map<String, String>> pdfFormats = [
  {'id': 'classic', 'name': 'Classic', 'desc': 'Logo + company name, professional header'},
  {'id': 'minimal', 'name': 'Minimal', 'desc': 'Clean, no logo or name'},
  {'id': 'modern', 'name': 'Modern', 'desc': 'Logo + company name, accent bar'},
  {'id': 'professional', 'name': 'Professional', 'desc': 'Logo only, corporate style'},
  {'id': 'elegant', 'name': 'Elegant', 'desc': 'Company name only, refined layout'},
];

import { Calculator, FileImage, FileText, ScanLine } from 'lucide-react';

export const tools = [
  { icon: ScanLine, title: 'Image Resizer', text: 'Prepare photos and signatures for online forms.', action: 'Try tool', key: 'resize' },
  { icon: FileImage, title: 'Image to PDF', text: 'Combine image files into a shareable PDF.', action: 'Try tool', key: 'pdf' },
  { icon: FileText, title: 'Typing Test', text: 'Practise English and Marathi typing and improve your speed.', action: 'Start typing test', key: 'typing' },
  { icon: Calculator, title: 'Calculators', text: 'Quick age, GST and everyday calculations.', action: 'Open tools', key: 'calc' },
];

import { Calculator, FileImage, FileText, ScanLine } from 'lucide-react';

export const tools = [
  { icon: ScanLine, title: 'Image Resizer', text: 'Prepare photos and signatures for online forms.', action: 'Resize an image', key: 'resize' },
  { icon: FileImage, title: 'Image to PDF', text: 'Turn a photo of a document into a PDF that is easy to share.', action: 'Make a PDF', key: 'pdf' },
  { icon: FileText, title: 'Typing Test', text: 'Practise English and Marathi typing and improve your speed.', action: 'Open typing test', key: 'typing' },
  { icon: Calculator, title: 'Calculators', text: 'Quick age, GST and everyday calculations.', action: 'Open tools', key: 'calc' },
];

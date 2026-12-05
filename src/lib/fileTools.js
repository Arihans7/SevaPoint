// In-browser utilities used by the Digital Tools section. Files never leave the browser.

export function resizeAndDownload(file, w, h) {
  if (!file || !(Number(w) > 0) || !(Number(h) > 0)) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = Number(w); c.height = Number(h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(blob => {
      if (blob) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'sevapoint-resized.png'; a.click();
        URL.revokeObjectURL(a.href);
      }
      URL.revokeObjectURL(url);
    }, 'image/png');
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}

export function imageToPdf(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const ratio = img.width / img.height;
    const pageW = 595.28, pageH = 841.89;
    let w = pageW - 72, h = w / ratio;
    if (h > pageH - 72) { h = pageH - 72; w = h * ratio; }
    const x = (pageW - w) / 2, y = (pageH - h) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const jpeg = canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    const bytes = Uint8Array.from(atob(jpeg), c => c.charCodeAt(0));
    const pdf = makePdf(bytes, img.width, img.height, pageW, pageH, x, y, w, h);
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'sevapoint-image.pdf'; a.click();
    URL.revokeObjectURL(a.href); URL.revokeObjectURL(url);
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}

function makePdf(jpeg, imgW, imgH, pageW, pageH, x, y, w, h) {
  const enc = s => new TextEncoder().encode(s), chunks = [], offsets = [];
  let length = 0;
  const add = b => { chunks.push(b); length += b.length; };
  const obj = (n, body) => { offsets[n] = length; add(enc(`${n} 0 obj\n${body}\nendobj\n`)); };
  add(enc('%PDF-1.4\n'));
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pageW + ' ' + pageH + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4] = length;
  add(enc(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`));
  add(jpeg);
  add(enc('\nendstream\nendobj\n'));
  const stream = `q ${w} 0 0 ${h} ${x} ${y} cm /Im0 Do Q`;
  obj(5, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  const xref = length;
  add(enc('xref\n0 6\n0000000000 65535 f \n'));
  for (let i = 1; i <= 5; i++) add(enc(String(offsets[i]).padStart(10, '0') + ' 00000 n \n'));
  add(enc(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  return new Blob(chunks);
}

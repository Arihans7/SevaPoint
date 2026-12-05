import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Calculator, FileImage, FileText, ScanLine, X } from 'lucide-react';
import { tools } from '../../data/tools';
import { imageToPdf, resizeAndDownload } from '../../lib/fileTools';

export default function ToolsSection() {
  const [activeTool, setActiveTool] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageWidth, setImageWidth] = useState('300');
  const [imageHeight, setImageHeight] = useState('300');
  const [calcAmount, setCalcAmount] = useState('1000');
  const [calcRate, setCalcRate] = useState('18');

  const openTool = (key) => {
    if (key === 'typing') {
      window.open('https://www.typingbuddy.com/', '_blank', 'noopener,noreferrer');
      return;
    }
    setActiveTool(key);
  };
  const closeModal = () => { setActiveTool(null); setImageFile(null); };
  const amount = Math.max(0, Number(calcAmount) || 0);
  const rate = Number(calcRate) || 0;

  return (
    <section className="section tools-section" id="tools">
      <div className="container">
        <div className="section-heading heading-row"><div><div className="eyebrow">USEFUL, EVERYDAY UTILITIES</div><h2>Small tools. Less hassle.</h2></div><div className="heading-side"><p>Quick utilities for common document and digital tasks. Some tools are available in this demo; others are marked as coming soon.</p></div></div>
        <div className="tools-grid">{tools.map((t, i) => { const Icon = t.icon; return <article className="tool-card" key={t.key}><div className={`tool-icon tool-${i}`}><Icon size={22}/></div><div className="tool-number">0{i + 1}</div><h3>{t.title}</h3><p>{t.text}</p><button className="text-link" onClick={() => openTool(t.key)}>{t.action} <ArrowUpRight size={15}/></button></article>; })}</div>
      </div>

      {activeTool && <div className="modal-backdrop" role="presentation" onClick={closeModal}><div className="tool-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={closeModal} aria-label="Close tool"><X size={20}/></button>
        {activeTool === 'resize' && <><div className="modal-icon"><ScanLine size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">Image resizer</h2><p>Resize an image in your browser. Choose dimensions and download the resized copy.</p><label className="upload-zone"><FileImage size={25}/><strong>{imageFile?.name || 'Choose an image'}</strong><span>PNG, JPG or WEBP</span><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)}/></label><div className="dimension-row"><label>Width (px)<input type="number" min="1" max="5000" value={imageWidth} onChange={e => setImageWidth(e.target.value)}/></label><label>Height (px)<input type="number" min="1" max="5000" value={imageHeight} onChange={e => setImageHeight(e.target.value)}/></label></div><button className="button button-primary full-button" disabled={!imageFile} onClick={() => resizeAndDownload(imageFile, imageWidth, imageHeight)}>Resize & download <ArrowRight size={16}/></button></>}
        {activeTool === 'pdf' && <><div className="modal-icon"><FileImage size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">Image to PDF</h2><p>Select image files to create a PDF in your browser. Your selected images are not uploaded to a server.</p><label className="upload-zone"><FileImage size={25}/><strong>{imageFile?.name || 'Choose an image'}</strong><span>Choose a JPG or PNG image</span><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)}/></label><button className="button button-primary full-button" disabled={!imageFile} onClick={() => imageToPdf(imageFile)}>Create PDF <ArrowRight size={16}/></button><p className="form-note">This lightweight demo supports one image per PDF. Multi-page support can be added later.</p></>}
        {activeTool === 'calc' && <><div className="modal-icon"><Calculator size={22}/></div><div className="eyebrow">DIGITAL TOOL</div><h2 id="modal-title">GST calculator</h2><p>Estimate GST on an amount. Confirm the applicable rate for your transaction.</p><div className="dimension-row"><label>Amount (₹)<input type="number" min="0" value={calcAmount} onChange={e => setCalcAmount(e.target.value)}/></label><label>GST rate<select value={calcRate} onChange={e => setCalcRate(e.target.value)}><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option></select></label></div><div className="calc-result"><span>GST amount</span><strong>₹{(amount * rate / 100).toFixed(2)}</strong><span>Total with GST</span><strong>₹{(amount * (1 + rate / 100)).toFixed(2)}</strong></div></>}
        {activeTool === 'typing' && <><div className="modal-icon"><FileText size={22}/></div><div className="eyebrow">COMING SOON</div><h2 id="modal-title">Typing practice</h2><p>Marathi and English typing practice is planned for a future update. For now, contact the centre to ask about available typing services.</p><Link className="button button-primary full-button" to="/contact" onClick={closeModal}>Ask the centre <ArrowRight size={16}/></Link></>}
      </div></div>}
    </section>
  );
}

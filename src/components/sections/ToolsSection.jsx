import React, { useEffect, useState } from 'react';
import { ArrowUpRight, FileImage, X } from 'lucide-react';
import { tools } from '../../data/tools';
import { imageToPdf, resizeAndDownload } from '../../lib/fileTools';

const TYPING_URL = 'https://www.typingbuddy.com/';
const rupees = (value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Free document utilities, with the GST calculator working right on the page. */
export default function ToolsSection() {
  const [activeTool, setActiveTool] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageWidth, setImageWidth] = useState('300');
  const [imageHeight, setImageHeight] = useState('300');
  const [calcAmount, setCalcAmount] = useState('1000');
  const [calcRate, setCalcRate] = useState('18');

  const closeModal = () => { setActiveTool(null); setImageFile(null); };
  useEffect(() => {
    if (!activeTool) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTool]);

  const amount = Math.max(0, Number(calcAmount) || 0);
  const rate = Number(calcRate) || 0;
  const gst = amount * rate / 100;
  const listed = tools.filter(tool => tool.key !== 'calc');

  return (
    <section className="sp-band" id="tools" aria-labelledby="tools-title">
      <div className="sp-wrap">
        <div className="sp-head">
          <h2 id="tools-title">Digital tools</h2>
          <p className="sp-lead">Quick utilities for common document tasks, free to use. Your files stay on your phone or computer.</p>
        </div>
        <div className="sp-tools">
          <ul className="sp-tool-list">
            {listed.map(tool => {
              const Icon = tool.icon;
              return (
                <li className="sp-tool" key={tool.key}>
                  <span className="sp-tool-icon"><Icon size={22} /></span>
                  <div><h3>{tool.title}</h3><p>{tool.text}</p></div>
                  {tool.key === 'typing'
                    ? <a className="ui-btn ui-btn--outline ui-btn--small" href={TYPING_URL} target="_blank" rel="noopener noreferrer">{tool.action} <ArrowUpRight size={15} /></a>
                    : <button type="button" className="ui-btn ui-btn--outline ui-btn--small" onClick={() => setActiveTool(tool.key)}>{tool.action}</button>}
                </li>
              );
            })}
          </ul>
          <div className="sp-calc" aria-labelledby="calc-title">
            <form className="sp-calc-form" onSubmit={event => event.preventDefault()}>
              <h3 id="calc-title">GST calculator</h3>
              <label className="ui-field" htmlFor="calc-amt">Amount before GST (₹)<input id="calc-amt" className="ui-input" type="number" inputMode="decimal" min="0" step="any" value={calcAmount} onChange={e => setCalcAmount(e.target.value)} /></label>
              <label className="ui-field" htmlFor="calc-rate">GST rate<select id="calc-rate" className="ui-input" value={calcRate} onChange={e => setCalcRate(e.target.value)}><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option></select></label>
            </form>
            <div className="sp-calc-out" aria-live="polite">
              <span>Total with GST</span>
              <b>{rupees(amount + gst)}</b>
              <small>GST {rupees(gst)} (CGST {rupees(gst / 2)} + SGST {rupees(gst / 2)})</small>
            </div>
          </div>
        </div>
      </div>

      {activeTool && (
        <div className="ui-modal-backdrop" role="presentation" onClick={closeModal}>
          <div className="ui-modal sp-tool-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e => e.stopPropagation()}>
            <button type="button" className="sp-modal-close" onClick={closeModal} aria-label="Close tool"><X size={20} /></button>
            {activeTool === 'resize' && <>
              <h2 id="modal-title">Image resizer</h2>
              <p>Resize a photo or signature in your browser and download the copy.</p>
              <label className="sp-upload"><FileImage size={24} /><strong>{imageFile?.name || 'Choose an image'}</strong><span>PNG, JPG or WEBP</span><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></label>
              <div className="sp-two">
                <label className="ui-field">Width (px)<input className="ui-input" type="number" min="1" max="5000" value={imageWidth} onChange={e => setImageWidth(e.target.value)} /></label>
                <label className="ui-field">Height (px)<input className="ui-input" type="number" min="1" max="5000" value={imageHeight} onChange={e => setImageHeight(e.target.value)} /></label>
              </div>
              <button type="button" className="ui-btn ui-btn--primary ui-btn--block" disabled={!imageFile} onClick={() => resizeAndDownload(imageFile, imageWidth, imageHeight)}>Resize and download</button>
            </>}
            {activeTool === 'pdf' && <>
              <h2 id="modal-title">Image to PDF</h2>
              <p>Turn a photo of a document into a PDF. The image is not uploaded anywhere.</p>
              <label className="sp-upload"><FileImage size={24} /><strong>{imageFile?.name || 'Choose an image'}</strong><span>JPG or PNG, one image per PDF</span><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></label>
              <button type="button" className="ui-btn ui-btn--primary ui-btn--block" disabled={!imageFile} onClick={() => imageToPdf(imageFile)}>Create PDF</button>
            </>}
          </div>
        </div>
      )}
    </section>
  );
}

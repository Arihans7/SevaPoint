import React from 'react';

/** Three application forms on the counter: the light (CSS) version of the hero picture. */
export default function PaperStack() {
  return (
    <div className="sp-paper-stack" aria-hidden="true">
      <div className="sp-paper" /><div className="sp-paper" /><div className="sp-paper"><span className="sp-paper-stamp" /></div>
    </div>
  );
}

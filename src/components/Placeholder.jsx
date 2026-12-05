import React from 'react';

/** Renders text, highlighting any [square-bracket placeholder] so unapproved values are easy to spot. */
export default function WithPlaceholders({ text }) {
  return String(text).split(/(\[[^\]]+\])/g).map((part, index) => (
    /^\[[^\]]+\]$/.test(part) ? <mark className="placeholder-mark" key={index}>{part}</mark> : part
  ));
}

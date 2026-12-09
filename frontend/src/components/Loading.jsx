import React from 'react';
export default function Loading({ text = 'Loading...' }) { return <div className="loading-state"><span className="spinner" />{text}</div>; }

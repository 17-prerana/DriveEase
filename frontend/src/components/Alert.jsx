import React from 'react';
export default function Alert({ type = 'error', children }) { return children ? <div className={`alert alert-${type}`} role="alert">{children}</div> : null; }

import React from 'react';
import { Link } from 'react-router-dom';

export default class AdminErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Admin page failed to render:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <div className="admin-content"><div className="empty-state"><span className="eyebrow accent">Admin workspace</span><h2>We couldn’t load this page.</h2><p>Try returning to the dashboard, then open the page again.</p><Link to="/admin" className="button">Back to dashboard</Link></div></div>;
  }
}

import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary atrapó un error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem' }}>
          <h2>Ocurrió un error</h2>
          <p>Recarga la página o intenta nuevamente. Si el problema persiste, contacta al administrador.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;



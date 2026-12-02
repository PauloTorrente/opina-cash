import React from 'react';

// Catches any render-time crash below it and shows a recovery screen
// instead of a blank white page. Deliberately dependency-free (no i18n
// context, no styled-components theme): if one of those is what broke,
// this screen must still render. Text is bilingual ES/PT on purpose.
//
// `resetKey` (the current route) clears the error when the user navigates,
// so one broken page never locks them out of the rest of the app.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] UI crash caught:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    const wrap = {
      minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', fontFamily: 'system-ui, -apple-system, sans-serif',
    };
    const card = {
      maxWidth: 420, width: '100%', textAlign: 'center', background: '#fff',
      borderRadius: 16, padding: '28px 24px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
    };
    const btn = {
      display: 'inline-block', margin: '6px', padding: '10px 18px', borderRadius: 999,
      border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 600,
    };

    return (
      <div style={wrap} role="alert">
        <div style={card}>
          <div style={{ fontSize: 40, marginBottom: 8 }} aria-hidden="true">⚠️</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 20, color: '#1f2d24' }}>Algo salió mal en esta pantalla</h2>
          <p style={{ margin: '0 0 6px', color: '#566258', fontSize: 15 }}>
            Tus datos están a salvo. Recarga la página o vuelve al inicio.
          </p>
          <p style={{ margin: '0 0 18px', color: '#8a958c', fontSize: 13 }}>
            Algo deu errado nesta tela. Seus dados estão seguros.
          </p>
          <button type="button" style={{ ...btn, background: '#2ecc71', color: '#fff' }} onClick={() => window.location.reload()}>
            Recargar / Recarregar
          </button>
          <button type="button" style={{ ...btn, background: '#eef3ef', color: '#1f2d24' }} onClick={() => { window.location.href = '/'; }}>
            Ir al inicio
          </button>
        </div>
      </div>
    );
  }
}

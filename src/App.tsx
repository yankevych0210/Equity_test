import { CalendarGrid } from './components/CalendarGrid/CalendarGrid';
import { css } from '../styled-system/css';

function App() {
  return (
    <div className={css({ maxWidth: '1200px', margin: '0 auto', padding: '2rem' })}>
      <header className={css({ marginBottom: '2rem', textAlign: 'center' })}>
        <h1 className={css({
          fontSize: '2.5rem',
          margin: 0,
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          backgroundClip: 'text',
          color: 'transparent',
        })}>
          Tumli Tasks
        </h1>
        <p className={css({ color: '#6b7280', marginTop: '0.5rem', fontSize: '1.1rem' })}>
          AI-Agent Service Management
        </p>
      </header>
      <main>
        <CalendarGrid />
      </main>
    </div>
  );
}

export default App;

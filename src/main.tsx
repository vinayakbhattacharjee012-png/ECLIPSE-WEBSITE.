import { createRoot } from 'react-dom/client';
import { PublicSite } from './Public';
import { usePath } from './site/router';
import './index.css';

// Standalone public website entry point. Operator and bot runtime are intentionally excluded.
const legacy = window.location.hash.match(/^#(\/[a-z]+)(\?.*)?$/);
if (legacy) window.history.replaceState({}, '', legacy[1] + (legacy[2] ?? ''));

function Root() {
  const path = usePath();
  return <PublicSite path={path} />;
}

createRoot(document.getElementById('root')!).render(<Root />);

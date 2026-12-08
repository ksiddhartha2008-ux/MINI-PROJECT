 'use client';
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="error-panel"><h2>Something went wrong</h2><p>The dashboard encountered an unexpected error.</p><button className="button primary" onClick={reset}>Reload dashboard</button></div>;
}

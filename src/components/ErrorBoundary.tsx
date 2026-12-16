import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { TRANSLATIONS, type AppLanguage } from '../i18n/translations';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

function getBoundaryLanguage(): AppLanguage {
  try {
    const saved = window.localStorage.getItem('coilguard_language');
    if (saved === 'en' || saved === 'hi' || saved === 'te' || saved === 'ta' || saved === 'es') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    const copy = TRANSLATIONS[getBoundaryLanguage()].errorBoundary;
    let readable = error.message || copy.defaultMessage;
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'resource'})`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, errorMessage: readable };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CoilGuard ErrorBoundary:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      const copy = TRANSLATIONS[getBoundaryLanguage()].errorBoundary;
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#07090E] p-6">
          <div className="max-w-lg w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg p-6">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400 mb-3">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {copy.title}
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 break-words">
              {this.state.errorMessage || copy.defaultMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {copy.reloadButton}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

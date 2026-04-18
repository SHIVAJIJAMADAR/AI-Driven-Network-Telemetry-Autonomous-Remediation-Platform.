import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

export interface DemoTourStep {
  path: string;
  title: string;
  description: string;
}

const TOUR_STEPS: DemoTourStep[] = [
  {
    path: '/',
    title: 'Mission Brief',
    description: 'Lead with the network quality prediction story and live SLA posture.',
  },
  {
    path: '/app/dashboard',
    title: 'Ops Command Center',
    description: 'Show quality radar, latency forecast, and real-time traffic pulse.',
  },
  {
    path: '/app/models',
    title: 'Model Intelligence',
    description: 'Explain how BR-LSTM, CNN-BiLSTM, and GNN collaborate for quality.',
  },
  {
    path: '/app/lab',
    title: 'Network Lab',
    description: 'Demonstrate packet flow animation and topology-level diagnostics.',
  },
  {
    path: '/app/about',
    title: 'Architecture Docs',
    description: 'Close with production architecture and control-loop reliability.',
  },
];

interface DemoUiContextValue {
  presenterMode: boolean;
  setPresenterMode: (value: boolean) => void;
  togglePresenterMode: () => void;
  tourRunning: boolean;
  tourStepIndex: number;
  tourSteps: DemoTourStep[];
  startTour: () => void;
  stopTour: () => void;
  setTourStepIndex: (index: number) => void;
}

const DemoUiContext = createContext<DemoUiContextValue | undefined>(undefined);

export function DemoUiProvider({ children }: PropsWithChildren) {
  const [presenterMode, setPresenterMode] = useState(false);
  const [tourRunning, setTourRunning] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  const value = useMemo<DemoUiContextValue>(
    () => ({
      presenterMode,
      setPresenterMode,
      togglePresenterMode: () => setPresenterMode((prev) => !prev),
      tourRunning,
      tourStepIndex,
      tourSteps: TOUR_STEPS,
      startTour: () => {
        setTourStepIndex(0);
        setTourRunning(true);
      },
      stopTour: () => setTourRunning(false),
      setTourStepIndex,
    }),
    [presenterMode, tourRunning, tourStepIndex],
  );

  return <DemoUiContext.Provider value={value}>{children}</DemoUiContext.Provider>;
}

export function useDemoUi() {
  const context = useContext(DemoUiContext);
  if (!context) {
    throw new Error('useDemoUi must be used within DemoUiProvider');
  }
  return context;
}

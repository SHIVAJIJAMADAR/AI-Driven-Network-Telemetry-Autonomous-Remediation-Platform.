import { useEffect, useRef, useState } from 'react';

export interface TelemetryData {
  flow_id: string;
  timestamp: number;
  qos?: {
    mu: number;
    sigma: number;
  };
  ddos?: {
    probability: number;
  };
  rca?: {
    root_cause_node: string;
    confidence: number;
  };
  metrics?: {
    rate: number;
    errors: number;
    duration: number;
    utilization: number;
    saturation: number;
  };
}

export const useTelemetrySocket = (url: string) => {
  const [data, setData] = useState<TelemetryData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      setIsConnected(true);
      console.log('Telemetry WebSocket connected');
    };

    socket.onmessage = (event) => {
      const message: TelemetryData = JSON.parse(event.data);
      setData((prev) => [...prev.slice(-100), message]); // Keep last 100 points
    };

    socket.onclose = () => {
      setIsConnected(false);
      console.log('Telemetry WebSocket disconnected');
    };

    return () => {
      socket.close();
    };
  }, [url]);

  return { data, isConnected };
};

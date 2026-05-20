export interface SignalParameters {
  frequency: number;
  dutyCycle: number;
  pulseWidth: number;
  period: number;
}

export function calculateSignalParameters(
  rpm: number,
  cylinders: number
): SignalParameters {
  const frequency = (rpm * cylinders) / 120;
  const period = frequency > 0 ? 1000 / frequency : 0;
  const dutyCycle = 50;
  const pulseWidth = (period * dutyCycle) / 100;

  return {
    frequency: Math.round(frequency * 100) / 100,
    dutyCycle,
    pulseWidth: Math.round(pulseWidth * 100) / 100,
    period: Math.round(period * 100) / 100,
  };
}

export interface Preset {
  name: string;
  rpm: number;
  cylinders: number;
}

export const defaultPresets: Preset[] = [
  { name: 'Idle', rpm: 800, cylinders: 4 },
  { name: 'Cruise', rpm: 2500, cylinders: 4 },
  { name: 'Highway', rpm: 3500, cylinders: 4 },
  { name: 'Sport', rpm: 5000, cylinders: 4 },
  { name: 'Redline', rpm: 7000, cylinders: 4 },
];

export interface DataLogEntry {
  timestamp: number;
  rpm: number;
  cylinders: number;
  frequency: number;
  dutyCycle: number;
}

export function createLogEntry(
  rpm: number,
  cylinders: number,
  parameters: SignalParameters
): DataLogEntry {
  return {
    timestamp: Date.now(),
    rpm,
    cylinders,
    frequency: parameters.frequency,
    dutyCycle: parameters.dutyCycle,
  };
}

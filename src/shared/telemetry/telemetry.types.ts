import type { z } from 'zod';
import type {
  TelemetryWindowSchema,
  TriAxialSamplesSchema,
} from './telemetry.schema';

export type TriAxialSamples = z.infer<typeof TriAxialSamplesSchema>;
export type TelemetryWindow = z.infer<typeof TelemetryWindowSchema>;

export interface TelemetryWindowValidationSuccess {
  ok: true;
  data: TelemetryWindow;
}

export interface TelemetryWindowValidationFailure {
  ok: false;
  errors: Array<{ path: string; message: string }>;
}

export type TelemetryWindowValidationResult =
  | TelemetryWindowValidationSuccess
  | TelemetryWindowValidationFailure;

export interface NormalizedReadingWithSource {
  timestamp: string;
  channelId: string;
  amplitude: number;
  unit: TelemetryWindow['unit'];
  source: TelemetryWindow['source'];
  windowId: string;
}

import { evaluateTcnAeResidual } from './dsp';

export interface TcnAeWindowInput {
  xSamples: number[];
  ySamples: number[];
  zSamples: number[];
  healthyTemplate: number[];
  axisScales?: { y: number; z: number };
}

export interface TcnAeInferenceResult {
  reconstructed: number[];
  pointwiseResidual: number[];
  rawResidual: number;
  latentDistance: number;
  engine: 'analytical-tcn-proxy' | 'onnxruntime-tcn-ae';
}

export interface TcnAeInferenceAdapter {
  readonly name: string;
  evaluateWindow(input: TcnAeWindowInput): Promise<TcnAeInferenceResult> | TcnAeInferenceResult;
}

/**
 * Unified TCN-AE anomaly scoring interface allowing drop-in replacement
 * of the analytical signal-processing proxy with a trained ONNX model.
 */
export interface IAnomalyScorer {
  readonly name: string;
  readonly isTrainedModel: boolean;
  scoreWindow(input: TcnAeWindowInput): Promise<TcnAeInferenceResult> | TcnAeInferenceResult;
}

/**
 * Analytical TCN-AE proxy scorer (deterministic DSP reconstruction residual).
 * Explicitly marked isTrainedModel = false until replaced by an exported .onnx model.
 */
export class AnalyticalTcnAeAdapter implements TcnAeInferenceAdapter, IAnomalyScorer {
  public readonly name = 'analytical-tcn-proxy';
  public readonly isTrainedModel = false;

  public evaluateWindow(input: TcnAeWindowInput): TcnAeInferenceResult {
    const res = evaluateTcnAeResidual(
      input.xSamples,
      input.ySamples,
      input.zSamples,
      input.healthyTemplate,
      input.axisScales
    );
    return {
      ...res,
      engine: 'analytical-tcn-proxy',
    };
  }

  public scoreWindow(input: TcnAeWindowInput): TcnAeInferenceResult {
    return this.evaluateWindow(input);
  }
}

export const PlaceholderTcnAeScorer = AnalyticalTcnAeAdapter;
export const defaultTcnAeAdapter = new AnalyticalTcnAeAdapter();

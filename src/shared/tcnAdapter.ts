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

export class AnalyticalTcnAeAdapter implements TcnAeInferenceAdapter {
  public readonly name = 'analytical-tcn-proxy';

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
}

export const defaultTcnAeAdapter = new AnalyticalTcnAeAdapter();

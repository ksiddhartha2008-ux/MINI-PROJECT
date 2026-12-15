import fs from 'fs';
import path from 'path';
import {
  AnalyticalTcnAeAdapter,
  type IAnomalyScorer,
  type TcnAeInferenceAdapter,
  type TcnAeInferenceResult,
  type TcnAeWindowInput,
} from '../shared/tcnAdapter';
import { computeRms, clamp } from '../shared/dsp';
import { logger } from './logger';

interface OrtTensor {
  data: Float32Array;
  dims: readonly number[];
}

interface OrtSession {
  inputNames: readonly string[];
  outputNames: readonly string[];
  run(feeds: Record<string, OrtTensor>): Promise<Record<string, OrtTensor>>;
}

interface OrtModule {
  InferenceSession: {
    create(modelPath: string): Promise<OrtSession>;
  };
  Tensor: new (type: 'float32', data: Float32Array, dims: number[]) => OrtTensor;
}

export class OnnxTcnAeAdapter implements TcnAeInferenceAdapter, IAnomalyScorer {
  public readonly name = 'onnxruntime-tcn-ae';
  private readonly fallback = new AnalyticalTcnAeAdapter();
  private sessionPromise: Promise<{ ort: OrtModule; session: OrtSession } | null> | null = null;
  private readonly modelPath: string | undefined;
  private loadedOnnx = false;

  constructor(modelPath = process.env.COILGUARD_ONNX_MODEL_PATH) {
    this.modelPath = modelPath ? path.resolve(modelPath) : undefined;
  }

  public get isTrainedModel(): boolean {
    return this.loadedOnnx;
  }

  private async getSession(): Promise<{ ort: OrtModule; session: OrtSession } | null> {
    if (!this.modelPath || !fs.existsSync(this.modelPath)) {
      return null;
    }
    if (!this.sessionPromise) {
      this.sessionPromise = (async () => {
        try {
          const pkgName = 'onnxruntime-node';
          const ort = (await import(/* @vite-ignore */ pkgName)) as unknown as OrtModule;
          const session = await ort.InferenceSession.create(this.modelPath!);
          this.loadedOnnx = true;
          logger.info({ modelPath: this.modelPath }, 'Loaded TCN-AE ONNX runtime session');
          return { ort, session };
        } catch (err) {
          logger.warn(
            { err: err instanceof Error ? err.message : String(err) },
            'ONNX TCN-AE session unavailable; using analytical TCN-AE proxy scorer'
          );
          return null;
        }
      })();
    }
    return this.sessionPromise;
  }

  public async scoreWindow(input: TcnAeWindowInput): Promise<TcnAeInferenceResult> {
    return this.evaluateWindow(input);
  }

  public async evaluateWindow(input: TcnAeWindowInput): Promise<TcnAeInferenceResult> {
    const runtime = await this.getSession();
    if (!runtime) {
      return this.fallback.evaluateWindow(input);
    }

    try {
      const len = Math.min(input.xSamples.length, input.ySamples.length, input.zSamples.length);
      const flat = new Float32Array(3 * len);
      const rmsBase = Math.max(computeRms(input.healthyTemplate), 0.5);
      for (let i = 0; i < len; i++) {
        flat[i] = input.xSamples[i] / rmsBase;
        flat[len + i] = input.ySamples[i] / rmsBase;
        flat[2 * len + i] = input.zSamples[i] / rmsBase;
      }

      const inputName = runtime.session.inputNames[0] || 'input';
      const outputName = runtime.session.outputNames[0] || 'reconstruction';
      const tensor = new runtime.ort.Tensor('float32', flat, [1, 3, len]);
      const outputs = await runtime.session.run({ [inputName]: tensor });
      const reconTensor = outputs[outputName];
      if (!reconTensor || reconTensor.data.length < len) {
        return this.fallback.evaluateWindow(input);
      }

      const reconstructed: number[] = new Array(len);
      const pointwiseResidual: number[] = new Array(len);
      let errSum = 0;
      let maxSpike = 0;

      for (let i = 0; i < len; i++) {
        const reconX = reconTensor.data[i] * rmsBase;
        reconstructed[i] = Number(reconX.toFixed(4));
        const ex = (input.xSamples[i] - reconX) / rmsBase;
        const ey =
          (input.ySamples[i] - (reconTensor.data[len + i] ?? flat[len + i]) * rmsBase) / rmsBase;
        const ez =
          (input.zSamples[i] - (reconTensor.data[2 * len + i] ?? flat[2 * len + i]) * rmsBase) /
          rmsBase;
        const pointErr = Math.sqrt((ex * ex + ey * ey + ez * ez) / 3);
        pointwiseResidual[i] = Number(pointErr.toFixed(4));
        errSum += pointErr;
        if (pointErr > maxSpike) maxSpike = pointErr;
      }

      const meanErr = errSum / Math.max(len, 1);
      const rawResidual = clamp(Number((meanErr * 0.72 + maxSpike * 0.24).toFixed(4)), 0.06, 2.5);
      const latentDistance = Number((rawResidual * 2.35).toFixed(3));

      return {
        reconstructed,
        pointwiseResidual,
        rawResidual,
        latentDistance,
        engine: 'onnxruntime-tcn-ae',
      };
    } catch {
      return this.fallback.evaluateWindow(input);
    }
  }
}

export const serverTcnAeAdapter = new OnnxTcnAeAdapter();

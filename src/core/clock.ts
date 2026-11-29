/**
 * Fixed-step simulation clock with bounded catch-up accumulator.
 * Keeps simulation tick cadence deterministic regardless of render frame rate.
 */
export class WorldClock {
  readonly fixedStepSec: number;
  readonly maxCatchUpSteps: number;

  private accumulatorSec = 0;
  private tickCount = 0;
  private elapsedSec = 0;

  constructor(fixedHz = 60, maxCatchUpSteps = 5) {
    if (fixedHz <= 0) {
      throw new Error(`fixedHz must be positive, got ${fixedHz}`);
    }
    if (maxCatchUpSteps < 1) {
      throw new Error(`maxCatchUpSteps must be >= 1, got ${maxCatchUpSteps}`);
    }
    this.fixedStepSec = 1 / fixedHz;
    this.maxCatchUpSteps = maxCatchUpSteps;
  }

  get ticks(): number {
    return this.tickCount;
  }

  get elapsed(): number {
    return this.elapsedSec;
  }

  /**
   * Advances the accumulator by deltaSec and invokes onStep up to maxCatchUpSteps times.
   * Returns the number of fixed simulation steps executed.
   */
  advance(deltaSec: number, onStep: (stepSec: number, tick: number) => void): number {
    if (!Number.isFinite(deltaSec) || deltaSec < 0) {
      return 0;
    }

    const maxDelta = this.fixedStepSec * this.maxCatchUpSteps;
    this.accumulatorSec = Math.min(this.accumulatorSec + deltaSec, maxDelta);

    let steps = 0;
    while (this.accumulatorSec + 1e-9 >= this.fixedStepSec && steps < this.maxCatchUpSteps) {
      this.accumulatorSec -= this.fixedStepSec;
      if (this.accumulatorSec < 0) {
        this.accumulatorSec = 0;
      }
      this.tickCount += 1;
      this.elapsedSec += this.fixedStepSec;
      onStep(this.fixedStepSec, this.tickCount);
      steps += 1;
    }

    return steps;
  }
}

// ==================================================================
// PERFORMANCE MONITORING UTILITY
// ==================================================================

import React from "react";

export interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, PerformanceMetric> = new Map();
  private completedMetrics: PerformanceMetric[] = [];
  private readonly MAX_METRICS = 100;

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Start measuring performance for a specific operation
   */
  startMeasure(name: string, metadata?: Record<string, any>): void {
    const metric: PerformanceMetric = {
      name,
      startTime: performance.now(),
      metadata,
    };

    this.metrics.set(name, metric);
  }

  /**
   * End measuring performance for a specific operation
   */
  endMeasure(name: string): number | null {
    const metric = this.metrics.get(name);

    if (!metric) {
      console.warn(`Performance metric "${name}" not found`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    const completedMetric: PerformanceMetric = {
      ...metric,
      endTime,
      duration,
    };

    // Move to completed metrics
    this.completedMetrics.unshift(completedMetric);
    this.metrics.delete(name);

    // Keep only recent metrics
    if (this.completedMetrics.length > this.MAX_METRICS) {
      this.completedMetrics = this.completedMetrics.slice(0, this.MAX_METRICS);
    }

    // Log slow operations in development
    if (__DEV__ && duration > 1000) {
      console.warn(
        `Slow operation detected: ${name} took ${duration.toFixed(2)}ms`
      );
    }

    return duration;
  }

  /**
   * Measure a function execution time
   */
  async measureAsync<T>(
    name: string,
    fn: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    this.startMeasure(name, metadata);

    try {
      const result = await fn();
      this.endMeasure(name);
      return result;
    } catch (error) {
      this.endMeasure(name);
      throw error;
    }
  }

  /**
   * Measure a synchronous function execution time
   */
  measureSync<T>(name: string, fn: () => T, metadata?: Record<string, any>): T {
    this.startMeasure(name, metadata);

    try {
      const result = fn();
      this.endMeasure(name);
      return result;
    } catch (error) {
      this.endMeasure(name);
      throw error;
    }
  }

  /**
   * Get performance statistics
   */
  getStats(): {
    totalMeasurements: number;
    averageDuration: number;
    slowestOperations: PerformanceMetric[];
    recentOperations: PerformanceMetric[];
  } {
    const completedWithDuration = this.completedMetrics.filter(
      (m) => m.duration !== undefined
    );

    const totalDuration = completedWithDuration.reduce(
      (sum, metric) => sum + (metric.duration || 0),
      0
    );

    const averageDuration =
      completedWithDuration.length > 0
        ? totalDuration / completedWithDuration.length
        : 0;

    const slowestOperations = [...completedWithDuration]
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))
      .slice(0, 10);

    const recentOperations = this.completedMetrics.slice(0, 10);

    return {
      totalMeasurements: completedWithDuration.length,
      averageDuration,
      slowestOperations,
      recentOperations,
    };
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics.clear();
    this.completedMetrics = [];
  }

  /**
   * Get metrics by name pattern
   */
  getMetricsByPattern(pattern: RegExp): PerformanceMetric[] {
    return this.completedMetrics.filter((metric) => pattern.test(metric.name));
  }
}

// Export singleton instance
export const performanceMonitor = PerformanceMonitor.getInstance();

/**
 * Decorator for measuring method performance
 */
export function measurePerformance(name?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    const measureName = name || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      return performanceMonitor.measureAsync(
        measureName,
        () => originalMethod.apply(this, args),
        { className: target.constructor.name, method: propertyKey }
      );
    };

    return descriptor;
  };
}

/**
 * React hook for measuring component render performance
 */
export function usePerformanceTracking(componentName: string) {
  const renderCount = React.useRef(0);
  const mountTime = React.useRef<number>(0);

  React.useEffect(() => {
    mountTime.current = performance.now();

    return () => {
      if (mountTime.current) {
        const duration = performance.now() - mountTime.current;
        performanceMonitor.startMeasure(`${componentName}.lifecycle`);
        performanceMonitor.endMeasure(`${componentName}.lifecycle`);
      }
    };
  }, [componentName]);

  React.useEffect(() => {
    renderCount.current += 1;

    if (renderCount.current > 10 && __DEV__) {
      console.warn(
        `Component ${componentName} has rendered ${renderCount.current} times`
      );
    }
  });

  const measureOperation = React.useCallback(
    (operationName: string, fn: () => void | Promise<void>) => {
      const fullName = `${componentName}.${operationName}`;

      if (fn.constructor.name === "AsyncFunction") {
        return performanceMonitor.measureAsync(
          fullName,
          fn as () => Promise<void>
        );
      } else {
        return performanceMonitor.measureSync(fullName, fn as () => void);
      }
    },
    [componentName]
  );

  return {
    measureOperation,
    renderCount: renderCount.current,
  };
}

/**
 * Memory usage monitoring
 */
export class MemoryMonitor {
  private static measurements: Array<{
    timestamp: number;
    usedJSHeapSize?: number;
    totalJSHeapSize?: number;
  }> = [];

  static startMonitoring(intervalMs: number = 30000): () => void {
    const interval = setInterval(() => {
      this.takeMeasurement();
    }, intervalMs);

    // Take initial measurement
    this.takeMeasurement();

    return () => clearInterval(interval);
  }

  private static takeMeasurement(): void {
    const measurement = {
      timestamp: Date.now(),
    };

    // Add memory info if available (web only)
    if (typeof window !== "undefined" && (window as any).performance?.memory) {
      const memory = (window as any).performance.memory;
      Object.assign(measurement, {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
      });
    }

    this.measurements.unshift(measurement);

    // Keep only last 100 measurements
    if (this.measurements.length > 100) {
      this.measurements = this.measurements.slice(0, 100);
    }
  }

  static getMemoryStats() {
    return {
      measurements: this.measurements,
      currentUsage: this.measurements[0],
      trend: this.calculateTrend(),
    };
  }

  private static calculateTrend(): "increasing" | "decreasing" | "stable" {
    if (this.measurements.length < 5) return "stable";

    const recent = this.measurements.slice(0, 5);
    const older = this.measurements.slice(5, 10);

    const recentAvg =
      recent.reduce((sum, m) => sum + (m.usedJSHeapSize || 0), 0) /
      recent.length;
    const olderAvg =
      older.reduce((sum, m) => sum + (m.usedJSHeapSize || 0), 0) / older.length;

    const threshold = 1024 * 1024; // 1MB threshold

    if (recentAvg > olderAvg + threshold) return "increasing";
    if (recentAvg < olderAvg - threshold) return "decreasing";
    return "stable";
  }
}

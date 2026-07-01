// src/services/userSemaphore.ts

class Semaphore {
  private available: number;
  private queue: Array<() => void> = [];

  constructor(private max: number) {
    this.available = max;
  }

  async acquire(): Promise<() => void> {
    if (this.available > 0) {
      this.available--;
      return () => this.release();
    }

    return new Promise((resolve) => {
      this.queue.push(() => {
        this.available--;
        resolve(() => this.release());
      });
    });
  }

  private release() {
    this.available++;
    const next = this.queue.shift();
    if (next) next();
  }

  isLocked(): boolean {
    return this.available === 0;
  }
}

const MAX_CONCURRENT_PER_USER = 3;
const userSemaphores = new Map<string, Semaphore>();

export function getUserSemaphore(userId: string): Semaphore {
  if (!userSemaphores.has(userId)) {
    userSemaphores.set(userId, new Semaphore(MAX_CONCURRENT_PER_USER));
  }
  return userSemaphores.get(userId)!;
}
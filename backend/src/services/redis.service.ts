import Redis, { RedisOptions } from "ioredis";
class RedisService {
      private client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD || undefined,
      lazyConnect: true,
    });

    this.client.on("connect", () => {
      console.log("✅ Redis connected");
    });

    this.client.on("error", (err: Error) => {
      console.error("❌ Redis error:", err);
    });
  }

  async connect() {
    await this.client.connect();
  }

  async disconnect() {
    await this.client.quit();
  }

  async get(key:string) {
    return await this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number) {
    if (ttlSeconds) {
      await this.client.set(key, value, "EX", ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Sliding window rate limiter.
   * Returns true if the request is allowed.
   */
  async checkRateLimit(key: string, max: number, windowSeconds: number) {
    const current = await this.client.incr(key);

    if (current === 1) {
      await this.client.expire(key, windowSeconds);
    }

    return current <= max;
  }
}

const redisService = new RedisService();

export default redisService;
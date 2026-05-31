import memjs from "memjs";

const client = memjs.Client.create(
  Bun.env.MEMCACHED_URL ?? "localhost:11211"
);

export const cache = {
  set: (key: string, value: string, ttl = 3600) =>
    new Promise<void>((res, rej) =>
      client.set(key, value, { expires: ttl }, (err) =>
        err ? rej(err) : res()
      )
    ),
  get: (key: string) =>
    new Promise<string | null>((res, rej) =>
      client.get(key, (err, data) =>
        err ? rej(err) : res(data ? data.toString() : null)
      )
    ),
  del: (key: string) =>
    new Promise<void>((res, rej) =>
      client.delete(key, (err) => (err ? rej(err) : res()))
    ),
};

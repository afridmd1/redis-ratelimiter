import crypto from "node:crypto";

//connections
import redis from "../connections/redis.js";

//utils
import { getIpAddress, getIpKey } from "../utils/utilityFunctions.js";
import {
  luaScript,
  RATE_LIMIT,
  RATE_LIMIT_WINDOW,
} from "../utils/utilityData.js";

async function rateLimiter(req, res, next) {
  try {
    const ipAddress = getIpAddress(req),
      ipKey = getIpKey(ipAddress);

    const now = Date.now(),
      requestId = crypto.randomUUID();

    const [_, retryAfter, allowed] = await redis.eval(
      luaScript,
      1,
      ipKey,
      RATE_LIMIT,
      now,
      RATE_LIMIT_WINDOW,
      requestId,
    );

    if (!allowed) {
      const error = new Error(
        `Too many requests. Retry after ${retryAfter} seconds.`,
      );
      error.statusCode = 429;
      throw error;
    }

    //proceed to the next middleware/route handler
    next();
  } catch (err) {
    next(err);
  }
}

export default rateLimiter;

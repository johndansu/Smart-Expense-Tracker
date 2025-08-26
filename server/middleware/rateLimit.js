const rateLimit = require('express-rate-limit');

const createRateLimit = (maxAttempts, windowMs) => {
  return rateLimit({
    windowMs,
    max: maxAttempts,
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

module.exports = createRateLimit;

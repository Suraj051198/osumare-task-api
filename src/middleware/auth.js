function checkApiKey(req, res, next) {
  const apiKey = process.env.API_KEY;

  if (apiKey && req.get('x-api-key') !== apiKey) {
    return res.status(401).json({ error: 'Invalid or missing API key' });
  }

  next();
}

module.exports = checkApiKey;

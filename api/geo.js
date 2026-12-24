// The visitor's country, as seen by the host (two letters, nothing is stored). Used to pick the currency.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({ country: String(req.headers['x-vercel-ip-country'] || '').slice(0, 2).toUpperCase() });
};

const NodeCache = require('node-cache');

// 60-second TTL for doctor list caching (Task 5)
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;

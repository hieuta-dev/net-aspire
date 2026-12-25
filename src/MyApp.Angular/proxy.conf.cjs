const target =
  process.env.API_SERVICE_URL ||
  process.env.services__apiservice__http__0 ||
  'http://localhost:5499';

console.log(`[angular proxy] API_SERVICE_URL=${target}`);

module.exports = [
  {
    context: ['/api'],
    target,
    secure: false,
    changeOrigin: true,
  },
];

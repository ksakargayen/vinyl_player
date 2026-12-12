// BASE_URL=/vinyl_player is set only by the Pages build; dev stays at "/".
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, ...(process.env.BASE_URL && { baseUrl: process.env.BASE_URL }) },
});

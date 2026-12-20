const nextConfig = {
  turbopack: {
    resolveAlias: {
      '@albion-type/*': ['./packages/*']
    },
  },
};

module.exports = nextConfig;

const path = require('path');
const nodeExternals = require('webpack-node-externals');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = (_env, argv) => {
  const mode = argv.mode || 'development';
  const isProduction = mode === 'production';

  const javascriptRules = [
    {
      test: /\.jsx?$/,
      exclude: /node_modules/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env', '@babel/preset-react']
        }
      }
    },
    {
      test: /\.tsx?$/,
      exclude: /node_modules/,
      use: 'ts-loader'
    }
  ];

  const styleRules = {
    test: /\.s?css$/,
    use: [
      isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
      'css-loader',
      'postcss-loader',
      'sass-loader'
    ]
  };

  const client = {
    mode,
    entry: path.resolve(__dirname, 'src/client.tsx'),
    output: {
      path: path.resolve(__dirname, 'public'),
      filename: 'js/main.js',
      publicPath: '/'
    },
    devtool: isProduction ? false : 'eval-cheap-module-source-map',
    module: {
      rules: [...javascriptRules, styleRules]
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx']
    },
    plugins: isProduction
      ? [new MiniCssExtractPlugin({ filename: 'css/main.css' })]
      : []
  };

  const server = {
    mode,
    target: 'node',
    entry: path.resolve(__dirname, 'src/server.tsx'),
    output: {
      path: path.resolve(__dirname, 'src'),
      filename: 'server.min.js',
      libraryTarget: 'commonjs2'
    },
    externalsPresets: { node: true },
    externals: [nodeExternals()],
    node: { __dirname: false },
    module: {
      rules: javascriptRules
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx']
    }
  };

  return [server, client];
};

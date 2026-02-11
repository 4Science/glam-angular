const Webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const Path = require('path');
const fileSync = require('fs');
const sass = require('sass');


module.exports = {
  mode: 'production',
  entry: {
    annonaConfig: './src/annona-viewer/config.default.js',
    annonaLib: './src/annona-viewer/annona.min.js',
  },
  output: {
    path: Path.resolve(__dirname, '..' , 'dist/iiif/annona'),
    filename: '[name].js',
  },
  devServer: {
    contentBase: '../dist/iiif/annona',
  },
  performance: {
    maxAssetSize: 1000000,
    maxEntrypointSize: 1000000
  },
  resolve: {
    alias: {
      '/assets': Path.resolve(__dirname, '..', 'src/assets')
    },
    fallback: {
      url: false
    }
  },
  module: {
    rules: [
      {
        test: /\.s[ac]ss$/i,
        use: [
          "style-loader",
          "css-loader",
          {
            loader: "sass-loader",
            options: {
              sourceMap: true,
              implementation: sass,
              api: 'modern',
              sassOptions: {
                quietDeps: true,
                verbose: false,
                includePaths: [
                  Path.resolve(__dirname, '..', 'src/styles'),
                  Path.resolve(__dirname, '..', 'src')
                ],
                // sass complains about deprecation warnings in
                silenceDeprecations: [
                  'legacy-js-api',
                  'import',
                  'global-builtin',
                  'color-functions',
                  'abs-percent',
                  'mixed-decls',
                ]
              },
            },
          },
        ],
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/,
        type: 'asset/resource',
        generator: {
          filename: 'assets/fonts/[name][ext]'
        }
      }
    ],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: Path.resolve(__dirname, '..', 'src/annona-viewer/annona.html'), to: './index.html' },
        { from: Path.resolve(__dirname, '..', 'src/annona-viewer/annona.css'), to: './annona.css' },
        { from: Path.resolve(__dirname, '..', 'src/assets/fonts'), to: './assets/fonts' },
      ]
    })
  ]
};

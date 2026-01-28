const Webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const Path = require('path');
const fileSync = require('fs');

module.exports = {
  mode: 'production',
  entry: {
    annonaConfig: fileSync.existsSync('./src/annona-viewer/config.local.js')? './src/annona-viewer/config.local.js' :
      './src/annona-viewer/config.default.js'
  },
  output: {
    path: Path.resolve(__dirname, '..' , 'dist/iiif/annona'),
    filename: '[name].js',
  },
  devServer: {
    contentBase: '../dist/iiif/annona',
  },
  resolve: {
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
              sassOptions: (loaderContext) => {
                const { rootContext } = loaderContext;
                return {
                  loadPaths: Path.resolve(rootContext, "src/themes/glam/styles"),
                };
              },
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {from: './src/annona-viewer/annona.html', to: './index.html'},
      ]
    })
  ]
};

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
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {from: './src/annona-viewer/annona.html', to: './index.html'},
        {from: './src/annona-viewer/annona_global.css', to: './style.css'},
      ]
    })
  ]
};

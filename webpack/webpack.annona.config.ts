const Webpack = require('webpack');
const CopyWebpackPlugin_Annona = require('copy-webpack-plugin');
const Path = require('path');
const fileSync = require('fs');

module.exports = {
  mode: 'production',
  entry: {
    annona: fileSync.existsSync('./src/annona-viewer/config.local.js')? './src/annona-viewer/config.local.js' :
      './src/annona-viewer/config.default.js',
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
    }},
  plugins: [
    new CopyWebpackPlugin_Annona({
      patterns: [
        {from: './src/annona-viewer/annona.html', to: './index.html'},
      ]
    })
  ]
};

module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  setupFiles: ['<rootDir>/tests/wx-globals.js'],
  moduleNameMapper: {
    '^(\\.\\./)+utils/(.*)\\.js$': '<rootDir>/miniprogram/utils/$2.js'
  }
}

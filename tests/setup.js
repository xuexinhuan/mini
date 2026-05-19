/**
 * Helper to clear wx storage between tests.
 * Import in test files: require('./setup')
 * This registers a beforeEach hook for the importing test suite.
 */
beforeEach(() => {
  global.__wxTestStorage.clear()
})

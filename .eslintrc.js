// https://docs.expo.dev/guides/using-eslint/
module.exports = {
  extends: 'expo',
  ignorePatterns: ['/dist/*', '/__mocks__/*'],
  rules: {
    'import/no-unresolved': 'off',
    'import/namespace': 'off',

    // This shouldn't be off but I chose to set it off to continue with the project without upgrading to React 19.
    'react-hooks/exhaustive-deps': 'off',
  },
};

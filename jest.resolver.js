const fs = require('fs');

/**
 * jest-expo resolves `.native.*` files first. Reanimated 4's `initializers.native` calls
 * native-only APIs (`setCSSEventHandler`) on the JS fallback module it uses under Jest, which
 * throws as soon as Reanimated is imported. Use the portable `initializers` for that file only.
 * (Worklets is replaced by its own mock in jest.setup.ts.)
 */
const PATCHED = [/[\\/]react-native-reanimated[\\/].*[\\/]initializers\.native\.(js|ts)$/];

module.exports = (request, options) => {
  const resolved = options.defaultResolver(request, options);
  if (PATCHED.some((pattern) => pattern.test(resolved))) {
    const portable = resolved.replace(/\.native\.(js|ts)$/, '.$1');
    if (fs.existsSync(portable)) return portable;
  }
  return resolved;
};

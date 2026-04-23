const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

/**
 * Force all @react-navigation/* imports to resolve from the single root
 * copy in node_modules, regardless of which nested package is importing.
 *
 * Without this, Metro treats the copy inside expo-router/node_modules and
 * the root copy as two different module instances (different file paths).
 * That creates two separate React.createContext() calls for LinkingContext,
 * so NavigationContainer's provider and NativeStackView's consumer never
 * share the same context object → "Couldn't find a LinkingContext context".
 */
config.resolver.extraNodeModules = {
  '@react-navigation/native': path.resolve(projectRoot, 'node_modules/@react-navigation/native'),
  '@react-navigation/native-stack': path.resolve(
    projectRoot,
    'node_modules/@react-navigation/native-stack',
  ),
  '@react-navigation/bottom-tabs': path.resolve(
    projectRoot,
    'node_modules/@react-navigation/bottom-tabs',
  ),
  '@react-navigation/elements': path.resolve(
    projectRoot,
    'node_modules/@react-navigation/elements',
  ),
  '@react-navigation/core': path.resolve(projectRoot, 'node_modules/@react-navigation/core'),
  '@react-navigation/routers': path.resolve(projectRoot, 'node_modules/@react-navigation/routers'),
};

module.exports = config;

module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      // Logs go through logger from @/shared/lib/monitoring, which scrubs them before reporting
      files: ['src/**/*.ts', 'src/**/*.tsx'],
      rules: {
        'no-console': 'error',
      },
    },
    {
      // Mobilewright fixtures pass a `use()` callback that triggers React's hook rule
      files: ['e2e/**/*.ts'],
      rules: {
        'react-hooks/rules-of-hooks': 'off',
      },
    },
    {
      // App code uses the UI kit; only shared/ui may wrap React Native primitives
      files: ['src/**/*.ts', 'src/**/*.tsx'],
      excludedFiles: ['src/shared/ui/**', 'src/shared/lib/push/**', 'src/shared/lib/realtime/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: 'react-native',
                importNames: ['Text', 'TouchableOpacity'],
                message: 'Use Text and Touchable from @/shared/ui.',
              },
              {
                name: '@shopify/flash-list',
                message: 'Use List, Grid or SheetList (and useRecyclingState) from @/shared/ui.',
              },
            ],
            patterns: [
              {
                group: ['@/shared/components', '@/shared/components/*'],
                message: 'shared/components was replaced by @/shared/ui.',
              },
              {
                group: ['@react-native-firebase/*', 'react-native-notify-kit'],
                message: 'Use @/shared/lib/push.',
              },
              {
                group: ['@ably/*'],
                message: 'Use @/shared/lib/realtime.',
              },
            ],
          },
        ],
      },
    },
    {
      // Colors come from theme.colors; hex literals belong in shared/theme only
      files: ['src/**/*.ts', 'src/**/*.tsx'],
      excludedFiles: ['src/shared/theme/**'],
      rules: {
        'no-restricted-syntax': [
          'warn',
          {
            selector:
              'Literal[value=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
            message: 'Use a color from theme.colors instead of a hex literal.',
          },
        ],
      },
    },
  ],
};

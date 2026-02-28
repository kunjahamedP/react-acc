import { FlatCompat } from '@eslint/eslintrc';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const eslintConfig = [
    ...nextCoreWebVitals,
    ...compat.config({
        extends: ['prettier'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    name: 'next/link',
                    message: "Please use 'components/Link' instead",
                },
            ],
        },
    }),
    {
        ignores: [
            'node_modules/**',
            '.next/**',
            'out/**',
            'build/**',
            'next-env.d.ts',
            'playwright-report/**',
            'coverage/**',
            'test-results/**',
            '**/*.test.tsx',
            '**/*.test.ts',
            '**/*.spec.tsx',
            '**/*.spec.ts',
        ],
    },
];

export default eslintConfig;

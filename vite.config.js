import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
    build: {
        target: 'es2023',
        sourcemap: true,
    },
    plugins: [preact({
        jsxImportSource: 'preact'
    })],
	test: {
		environment: 'jsdom',
        include: [
            "test/*.js*"
        ],
        chaiConfig: {
            includeStack: true
        },
        coverage: {
            include: [
                "src/**/*.js*",
            ],
            exclude: [
                "test/*.js*",
            ],
            thresholds: {
                branches: 80,
                functions: 85,
                lines: 80,
                statements: 80
            }
        }
	}
})
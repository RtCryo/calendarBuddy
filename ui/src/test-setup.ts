import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import { setViewport } from './test-utils'

// jsdom has no layout. Tests run in a wide window unless they say otherwise.
beforeEach(() => setViewport(1440))

/// <reference types="vitest/jsdom" />
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Use the test document's storage even when Node exposes its own Web Storage API.
vi.stubGlobal('localStorage', jsdom.window.localStorage)

afterEach(() => {
  cleanup()
  localStorage.clear()
})

import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// What the running proxy does was checked with a container; this keeps the rules that make it so.
const config = readFileSync('nginx.conf', 'utf-8').replace(/#.*$/gm, '')

it('forwards the exchange, the renewal, and the sign-out only, and refuses the rest under /api/auth/', () => {
  const locations = [...config.matchAll(/^ {4}location (.*?) \{/gm)].map(match => match[1])
  expect(locations.filter(location => location.includes('auth'))).toEqual(['~ ^/api/auth/(token|refresh|logout)$', '= /api/auth', '/api/auth/'])
  expect(config).toContain('location /api/auth/ { return 404; }')
})

it('sets every upstream before a rewrite ends the rewrite directives', () => {
  for (const [, body] of config.matchAll(/^ {4}location .*?\{(.*?)^ {4}\}/gms)) {
    if (body.includes('break;')) expect(body.indexOf('set $')).toBeLessThan(body.indexOf('rewrite '))
  }
})

it('does not replace or hide cookies and the origin', () => {
  expect(config).not.toMatch(/proxy_set_header +(Cookie|Origin)|proxy_(hide|ignore)_header|proxy_cookie|proxy_pass_request_headers/i)
})

it('looks every upstream up again, because a restarted container can get another address', () => {
  const targets = [...config.matchAll(/proxy_pass +([^;]+);/g)].map(match => match[1])
  expect(targets.length).toBeGreaterThan(1)
  for (const target of targets) expect(target).toMatch(/^\$\w+$/)
  expect(config).toMatch(/resolver 127\.0\.0\.11 valid=10s/)
})

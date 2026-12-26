import test from 'node:test'
import assert from 'node:assert/strict'
import { siteURL, destination, exampleCode, theme, makeForm } from '../finder.js'

const base = 'https://studio.smugmug.com/'
test('root, nested folders, code case and outer whitespace', () => {
  assert.equal(destination(base, '  Ivy-22 '), base + 'Ivy-22')
  assert.equal(destination(base + 'Clients/2026/', 'Sea_2'), base + 'Clients/2026/Sea_2')
  assert.equal(exampleCode(base + 'Clients', base + 'Clients/June/'), 'June')
})
test('different folders and unlisted examples fail locally', () => {
  for (const path of ['Other/June','Clients/July/June','Clients/June/n-Ab12','Clients/June/i-333','Clients/June?k=abc']) {
    assert.throws(() => exampleCode(base + 'Clients', base + path))
  }
})
test('only photographer subdomains are allowed by default', () => {
  for (const host of ['http://studio.smugmug.com', 'https://studio.smugmug.com.example.com',
    'https://evil.test', 'https://studio.smugmug.com@evil.test', 'javascript:alert(1)', '//evil.test']) {
    assert.throws(() => siteURL(host))
  }
})
test('codes stay inside one path segment', () => {
  for (const code of ['', ' ', '..', 'a/b', '%2e%2e','?k=a','#x','n-Ab123','//evil.test','a\\b']) {
    assert.throws(() => destination(base, code))
  }
})
test('form escapes user labels and uses the configured destination', () => {
  const style = theme(new URLSearchParams({title:'<img src=x>',button:'"A&B"',color:'#fff;bad'}))
  const html = makeForm('https://example.org/open.html', base, style)
  assert.doesNotMatch(html, /<img|;bad/)
  assert.match(html, /&quot;A&amp;B&quot;/)
  assert.match(html, /name="folder" value="https:\/\/studio.smugmug.com\/"/)
  assert.match(html, /name="code" required/)
})

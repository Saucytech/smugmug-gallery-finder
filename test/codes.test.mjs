import test from 'node:test'
import assert from 'node:assert/strict'
import open from '../codes/api/open.mjs'
import { codeService, makeForm, theme } from '../finder.js'

test('embedded custom form sends only a code to the configured service by POST', () => {
  const base = codeService('https://example.vercel.app/')
  assert.equal(base, 'https://example.vercel.app')
  for (const url of ['http://example.vercel.app', 'https://example.vercel.app.fake', 'https://example.vercel.app/?code=abc']) {
    assert.throws(() => codeService(url))
  }
  const html = makeForm(base + '/api/open', null, theme(new URLSearchParams()))
  assert.match(html, /method="post" action="https:\/\/example\.vercel\.app\/api\/open"/)
  assert.match(html, /name="code"/)
  assert.doesNotMatch(html, /hidden|folder|smugmug\.com/)
})

const site = 'studio.smugmug.com'
const link = 'https://studio.smugmug.com/Clients/Maple/n-Example'
function request(code, method = 'POST') {
  const headers = {}
  const res = {
    setHeader(name, value) { headers[name] = value },
    status(value) { this.statusCode = value; return this },
    end() {}
  }
  open({method,headers:{'content-type':'application/x-www-form-urlencoded'},body:{code}}, res)
  assert.equal(headers['Cache-Control'], 'private, no-store')
  assert.equal(headers['Referrer-Policy'], 'no-referrer')
  return [res.statusCode, headers.Location]
}
test('server keeps the exact link and ignores case, spaces and hyphens', () => {
  process.env.GALLERY_HOST = site
  process.env.GALLERY_LINKS = JSON.stringify({'Demo-42':link})
  assert.deepEqual(request(' demo 42 '), [303, link])
  assert.deepEqual(request('Demo-42','GET'), [405,undefined])
  for (const code of ['','../Demo42','missing', ['Demo42'], 'constructor', 'https://evil.example']) {
    assert.deepEqual(request(code), [303, '/?retry=1'])
  }
})
test('duplicate codes, foreign sites and missing configuration fail closed', () => {
  process.env.GALLERY_HOST = site
  for (const routes of [{Test:link,'Te-st':link},{Test:'https://studio.smugmug.com.evil.example/a'},
    {Test:'https://other.smugmug.com/a'},{Test:'http://studio.smugmug.com/a'},{}]) {
    process.env.GALLERY_LINKS = JSON.stringify(routes)
    assert.deepEqual(request('Test'), [303, '/?retry=1'])
  }
  process.env.GALLERY_LINKS = '{'
  assert.deepEqual(request('Test'), [303, '/?unavailable=1'])
})

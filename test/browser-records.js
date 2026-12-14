'use strict'

const { EventEmitter } = require('events')
const test = require('tape')
const { Browser } = require('../dist/lib/browser')

test('browser discovers dotted instance names and decodes TXT attributes', function (t) {
  for (const suffix of ['', '.']) {
    const mdns = new EventEmitter()
    mdns.query = () => {}
    const browser = new Browser(mdns, { type: 'ipp' })
    const type = '_ipp._tcp.local'
    const fqdn = 'Office.Printer.' + type + suffix
    const host = 'printer.local' + suffix
    const rawTxt = [
      '', '=invalid', 'a', 'empty=', 'Label=first', 'label=second',
      'label=third', 'path=left=right', 'note=first\nsecond'
    ].map(value => Buffer.from(value))

    mdns.emit('response', {
      answers: [{ name: type, type: 'PTR', ttl: 120, data: fqdn }],
      additionals: [
        { name: '_print._sub.' + type + suffix, type: 'PTR', ttl: 120, data: fqdn },
        { name: fqdn, type: 'SRV', ttl: 120, data: { target: host, port: 631 } },
        { name: fqdn, type: 'TXT', ttl: 120, data: rawTxt },
        { name: host, type: 'A', ttl: 120, data: '192.0.2.10' }
      ]
    }, { address: '192.0.2.10' })

    browser.stop()
    t.equal(browser.services.length, 1)
    const [service] = browser.services
    if (!service) continue
    t.equal(service.name, 'Office.Printer')
    t.equal(service.fqdn, fqdn)
    t.equal(service.type, 'ipp')
    t.equal(service.protocol, 'tcp')
    t.deepEqual(service.subtypes, ['print'])
    t.deepEqual(service.txt, {
      a: true,
      empty: '',
      Label: 'first',
      path: 'left=right',
      note: 'first\nsecond'
    })
    t.deepEqual(service.rawTxt, rawTxt)
    t.deepEqual(service.addresses, ['192.0.2.10'])
  }
  t.end()
})

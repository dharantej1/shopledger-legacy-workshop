var assert = require('node:assert/strict');
var test = require('node:test');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function line(id, name, price, qty, hsn, gstRate) {
  return {
    id: id,
    name: name,
    price: price,
    qty: qty,
    hsn: hsn,
    gstRate: gstRate
  };
}

test('CURRENT BEHAVIOUR: #1001-style 5% and 12% lines use their HSN GST rates', function () {
  var items = [
    line(2, 'Toor Dal', 165, 2, '0713'),
    line(6, 'Cow Ghee', 550, 1, '0405')
  ];
  var order = { items: items, coupon: '' };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var pricingTotals = pricing.computeTotals(items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 880,
    discount: 0,
    tax: 82.5,
    cgst: 41.25,
    sgst: 41.25,
    total: 962.5,
    rows: [
      { name: 'Toor Dal', sku: '-', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 },
      { name: 'Cow Ghee', sku: '-', hsn: '0405', qty: 1, price: 550, gstPercent: 12, line: 550, lineTax: 66 }
    ]
  });
  assert.equal(pricingTotals.total, 962.5);
});

test('CURRENT BEHAVIOUR: #1002-style SAVE10 invoice discounts before HSN GST', function () {
  var items = [
    line(1, 'Basmati Rice', 640, 1, '1006'),
    line(4, 'Sunflower Oil', 220, 2, '1512')
  ];
  var order = { items: items, coupon: 'SAVE10' };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var pricingTotals = pricing.computeTotals(items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 1080,
    discount: 108,
    tax: 48.6,
    cgst: 24.3,
    sgst: 24.3,
    total: 1020.6,
    rows: [
      { name: 'Basmati Rice', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Sunflower Oil', sku: '-', hsn: '1512', qty: 2, price: 220, gstPercent: 5, line: 440, lineTax: 19.8 }
    ]
  });
  assert.equal(pricingTotals.total, 1020.6);
});

test('CURRENT BEHAVIOUR: #1004-style SAVE10 invoice honors its ₹150 cap and HSN GST', function () {
  var items = [
    line(1, 'Basmati Rice', 1120, 1, '1006'),
    line(6, 'Cow Ghee', 1120, 1, '0405')
  ];
  var order = { items: items, coupon: 'SAVE10' };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var pricingTotals = pricing.computeTotals(items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 2240,
    discount: 150,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65,
    rows: [
      { name: 'Basmati Rice', sku: '-', hsn: '1006', qty: 1, price: 1120, gstPercent: 5, line: 1120, lineTax: 52.25 },
      { name: 'Cow Ghee', sku: '-', hsn: '0405', qty: 1, price: 1120, gstPercent: 12, line: 1120, lineTax: 125.4 }
    ]
  });
  assert.equal(pricingTotals.total, 2267.65);
});

test('CURRENT BEHAVIOUR: #1008-style 18% lines produce matching invoice and pricing totals', function () {
  var items = [
    line(8, 'Masala Chai', 140, 1, '0902'),
    line(12, 'Kokum Sherbet', 180, 2, '2106')
  ];
  var order = { items: items, coupon: '' };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var pricingTotals = pricing.computeTotals(items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Masala Chai', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum Sherbet', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.equal(pricingTotals.total, 590);
});

test('invoice matches checkout for HSN GST and a capped SAVE10 discount', function () {
  var items = [
    line(1, 'Basmati Rice', 1120, 1, '1006'),
    line(6, 'Cow Ghee', 1120, 1, '0405')
  ];
  var order = { items: items, coupon: 'SAVE10' };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var pricingTotals = pricing.computeTotals(items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 2240,
    discount: 150,
    tax: 177.65,
    cgst: 88.83,
    sgst: 88.82,
    total: 2267.65,
    rows: [
      { name: 'Basmati Rice', sku: '-', hsn: '1006', qty: 1, price: 1120, gstPercent: 5, line: 1120, lineTax: 52.25 },
      { name: 'Cow Ghee', sku: '-', hsn: '0405', qty: 1, price: 1120, gstPercent: 12, line: 1120, lineTax: 125.4 }
    ]
  });
  assert.equal(invoiceFigures.subtotal, pricingTotals.subtotal);
  assert.equal(invoiceFigures.discount, pricingTotals.discount);
  assert.equal(invoiceFigures.tax, pricingTotals.tax);
  assert.equal(invoiceFigures.total, pricingTotals.total);
});

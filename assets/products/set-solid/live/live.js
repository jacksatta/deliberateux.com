// Set Solid, live. Built by tools/make_web.sh from the watch's own drawing code. Do not edit by hand.
(function () {
  'use strict';
  Number.prototype.toNumber || Object.defineProperty(Number.prototype, 'toNumber', { value: function () { return Math.trunc(this); } });
  var RAD = function (d) { return d * Math.PI / 180; };
  var G = { COLOR_TRANSPARENT: -1, TEXT_JUSTIFY_RIGHT: 0, TEXT_JUSTIFY_CENTER: 1, TEXT_JUSTIFY_LEFT: 2, ARC_CLOCKWISE: 1 };
  var OUT = (function(Graphics){var PAD = 10;
var DUSK = 0xDB8A54;
var S = 1.0;
var P = [];         
var ramp = null;    
var night = false;  
var big = false;    
var hot = [];       
var fTime = null;
var fVal = null;
var fLbl = null;
function px(v) {
return (v * S + 0.5).toNumber();
}
function pen(v) {
var w = px(v);
return w < 1 ? 1 : w;
}
function txt(dc, x, y, font, color, s, just) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.drawText(px(x), px(y) - PAD, font, s, just);
}
function rule(dc, x0, x1, y, w, color) {
if (x1 <= x0) { return; }
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x0), px(y - w / 2.0), px(x1) - px(x0), pen(w));
}
function meter(dc, x0, x1, y, pct, color) {
rule(dc, x0, x1, y, 2, P[3]);
if (pct != null) {
var p = pct > 1.0 ? 1.0 : (pct < 0.0 ? 0.0 : pct);
rule(dc, x0, x0 + (x1 - x0) * p, y, 5, color);
}
}
function fade(c) {
var r = (c >> 16) & 255;
var g = (c >> 8) & 255;
var b = c & 255;
var grey = r * 0.3 + g * 0.59 + b * 0.11;
r = ((r + grey) * 0.22).toNumber();
g = ((g + grey) * 0.22).toNumber();
b = ((b + grey) * 0.22).toNumber();
return (r << 16) | (g << 8) | b;
}
function roleColor(role) {
return role == 0 ? P[0] : P[3 + role];
}
function cell(dc, x, y, slot, just) {
if (slot == null) { return; }
txt(dc, x, y, fLbl, P[2], slot[0], just);
txt(dc, x, y + 22, fVal, roleColor(slot[2]), slot[1], just);
}
function icon(dc, kind, x, y) {
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2));
var cx = px(x);
var cy = px(y);
if (kind == 0) {           
dc.fillCircle(cx, cy, px(8));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(cx + px(5), cy - px(3), px(7));
} else if (kind == 1) {    
dc.drawCircle(cx, cy, px(7));
dc.drawLine(cx, cy, cx, cy - px(5));
dc.drawLine(cx, cy, cx + px(4), cy);
} else {                   
dc.drawRectangle(cx - px(5), cy - px(8), px(10), px(16));
dc.drawLine(cx - px(9), cy + px(8), cx + px(9), cy - px(8));
}
dc.setPenWidth(1);
}
function icons(dc, d, x, y) {
for (var i = 0; i < d.icons.length; i++) {
icon(dc, d.icons[i], x + i * 24, y);
}
}
function battery(dc, d, x, y) {
dc.setColor(powerColor(d), Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2));
dc.drawRectangle(px(x), px(y), px(28), px(15));
dc.fillRectangle(px(x + 29), px(y + 4), pen(3), px(7));
dc.fillRectangle(px(x + 4), px(y + 4), pen(20.0 * d.battery / 100.0), px(7));
dc.setPenWidth(1);
}
function low(d) {
return d.battery < 20;
}
function powerColor(d) {
return low(d) ? 0xFF4A17 : P[6];
}
function deg12(t) {
var a = 90.0 - t / 2.0;
while (a < 0) { a += 360.0; }
while (a >= 360) { a -= 360.0; }
return a;
}
function light(dc, c, r, rise, sunset, from, to, spent) {
var step = (sunset - rise) / 36.0;
for (var i = 0; i < 36; i++) {
var t0 = rise + step * i;
var t1 = t0 + step + (i < 35 ? 1.5 : 0);
if (t0 < from) { t0 = from; }
if (t1 > to) { t1 = to; }
if (t1 - t0 < 1.5) { continue; }
var ink = ramp == null ? P[4] : tone((i + 0.5) / 36.0);
dc.setColor(spent ? fade(ink) : ink, Graphics.COLOR_TRANSPARENT);
dc.drawArc(c, c, r, Graphics.ARC_CLOCKWISE, deg12(t0), deg12(t1));
}
}
function clockRing(dc, d) {
var c = px(227);
var r = px(217);
dc.setPenWidth(pen(2));
dc.setColor(P[3], Graphics.COLOR_TRANSPARENT);
dc.drawCircle(c, c, r);
if (d.rise != null && d.sunset != null) {
var set = d.sunset <= d.rise ? d.sunset + 1440 : d.sunset;
dc.setPenWidth(pen(5));
for (var k = -1; k < 2; k++) {
light(dc, c, r, d.rise + 1440 * k, set + 1440 * k, d.now - 720, d.now, true);
}
for (var m = -1; m < 2; m++) {
light(dc, c, r, d.rise + 1440 * m, set + 1440 * m, d.now, d.now + 720, false);
}
}
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(3));
for (var h = 0; h < 12; h++) {
var q = h * 0.5235988;
dc.drawLine(px(227 + 212 * Math.cos(q)), px(227 + 212 * Math.sin(q)),
px(227 + 222 * Math.cos(q)), px(227 + 222 * Math.sin(q)));
}
var a = RAD(deg12(d.now));
var x = c + r * Math.cos(a);
var y = c - r * Math.sin(a);
dc.fillCircle(x, y, px(12));
var c1 = P[0];
if (d.rise != null && d.sunset != null) {
c1 = ((d.now >= d.rise && d.now < d.sunset) || evening(d)) ? P[4] : P[1];
}
dc.setColor(c1, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(x, y, px(8));
dc.setPenWidth(1);
}
function drawIndex(dc, d) {}
function drawQuiet(dc, d) {}
function drawStack(dc, d) {}
function tinted() {
return P[4] != P[0];
}
function evening(d) {
var since = d.now - d.sunset;
if (since < 0) { since += 1440; }
return since <= 120;
}
function mix(a, b, k) {
var r = (a >> 16) & 255;
var g = (a >> 8) & 255;
var l = a & 255;
r = (r + (((b >> 16) & 255) - r) * k).toNumber();
g = (g + (((b >> 8) & 255) - g) * k).toNumber();
l = (l + ((b & 255) - l) * k).toNumber();
return (r << 16) | (g << 8) | l;
}
function tone(p) {
for (var i = 1; i < ramp.length; i++) {
if (p <= ramp[i][0]) {
var a = ramp[i - 1];
var b = ramp[i];
return mix(a[1], b[1], (p - a[0]) / (b[0] - a[0]));
}
}
return ramp[ramp.length - 1][1];
}
function mood(d) {
ramp = null;
if (!tinted() || d.rise == null || d.sunset == null || d.sunset <= d.rise) { return; }
var sun = P[4];
if (sun == 0xFF4A17) {
ramp = [[0.0, 0xC97B66], [0.2, 0xE0A469], [0.5, 0xF0D3A6],
[0.75, 0xE6A25E], [0.92, 0xDC7748], [1.0, DUSK]];
} else {               
ramp = [[0.0, sun], [0.5, mix(sun, P[0], 0.6)], [0.88, sun], [1.0, DUSK]];
}
if (d.now >= d.rise && d.now < d.sunset) {
sun = tone(1.0 * (d.now - d.rise) / (d.sunset - d.rise));
} else {
sun = evening(d) ? DUSK : ramp[0][1];
}
P = [P[0], P[1], P[2], P[3], sun, P[5], P[6], P[7], P[8]];
}
function sky(dc, kind, x, y) {
dc.setPenWidth(pen(2));
if (kind == 0 || kind == 2) {
var sx = kind == 2 ? x + 6 : x;
var sy = kind == 2 ? y - 5 : y;
dc.setColor(P[4], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(sx), px(sy), px(5));
for (var i = 0; i < 8; i++) {
var a = i * 0.7854;
dc.drawLine(px(sx + 8 * Math.cos(a)), px(sy + 8 * Math.sin(a)),
px(sx + 11 * Math.cos(a)), px(sy + 11 * Math.sin(a)));
}
if (kind == 0) { dc.setPenWidth(1); return; }
} else if (kind == 1) {
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y), px(9));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x + 5), px(y - 3), px(8));
dc.setPenWidth(1);
return;
}
var up = kind > 3 ? 3 : 0;
if (kind == 2) {           
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y), px(10));
}
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - up), px(7));
dc.fillCircle(px(x - 7), px(y + 3 - up), px(5));
dc.fillCircle(px(x + 7), px(y + 3 - up), px(5));
dc.fillRectangle(px(x - 7), px(y + 1 - up), px(14), px(7));
for (var j = -1; j < 2; j++) {
if (kind == 4) {
dc.setPenWidth(pen(2.6));
dc.setColor(tinted() ? 0x4DA6EA : P[1], Graphics.COLOR_TRANSPARENT);
dc.drawLine(px(x + j * 6 + 1), px(y + 7), px(x + j * 6 - 2), px(y + 13));
}
if (kind == 5) { dc.fillCircle(px(x + j * 6), px(y + 10), pen(1.6)); }
}
dc.setPenWidth(1);
}
function heart(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x - 5), px(y - 3), px(5.5));
dc.fillCircle(px(x + 5), px(y - 3), px(5.5));
dc.fillPolygon([[px(x - 10), px(y - 1)], [px(x), px(y - 5)], [px(x + 10), px(y - 1)], [px(x), px(y + 10)]]);
}
function spark(dc, x, y, w, h, a, color) {
var n = a.length;
if (n < 2) {
rule(dc, x - w / 2.0, x + w / 2.0, y + h / 2.0, 2, P[3]);
return;
}
var x0 = x - w / 2.0;
var step = 1.0 * w / (n - 1);
dc.setPenWidth(pen(2));
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
for (var i = 1; i < n; i++) {
dc.drawLine(px(x0 + step * (i - 1)), px(y + h * (1 - a[i - 1])),
px(x0 + step * i), px(y + h * (1 - a[i])));
}
dc.setPenWidth(1);
dc.setColor(P[0], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x0 + w), px(y + h * (1 - a[n - 1])), px(3));
}
function strides(dc, y, pct) {
for (var i = 0; i < 40; i++) {
var x = 47.4 + i * 8.75 + (i / 10).toNumber() * 4.2;    
var on = pct != null && pct * 40 >= i + 0.5;
rule(dc, x, x + 5.2, y, on ? 5 : 3, on ? P[5] : P[3]);
}
}
function energy(dc, y, pct) {
if (pct == null) {
rule(dc, 34, 420, y, 2, P[3]);
return;
}
person(dc, 42, y, P[8]);
rule(dc, 60, 420, y, 2, P[3]);
rule(dc, 60, 60 + 360 * pct, y, 4, P[8]);
}
function person(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - 5), px(4));      
dc.fillCircle(px(x), px(y + 8), px(8));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x - 9), px(y + 8), px(18), px(10));
}
function drawGalley(dc, d) {
var mid = Graphics.TEXT_JUSTIFY_CENTER;
var left = Graphics.TEXT_JUSTIFY_LEFT;
var w = 0;
P = P.slice(0, 9);
var sea = P[4] == 0x8DEBDD;                       
var blue = sea || P[4] == 0xFF4A17;               
var grey = blue ? 0x9DB0C0 : P[1];       
var cool = blue ? 0xA6CDEE : P[0];
mood(d);
if (sea) { P[4] = DUSK; }                         
clockRing(dc, d);
var date = d.dow + " " + d.day;
w = dc.getTextWidthInPixels(date, fLbl) / S;
var n = d.icons.length * 24;
txt(dc, 227 - n / 2.0, 41, fLbl, P[0], date, mid);
icons(dc, d, 227 + (w - n) / 2.0 + 16, 48);
var range = d.hilo == null ? "TEMP" : d.hilo;
w = dc.getTextWidthInPixels(range, fLbl) / S;
txt(dc, w > 64 ? 97 + w / 2.0 : 129, 73, fLbl, P[2], range, mid);    
var temp = d.temp == null ? "--" : d.temp;
var wet = (d.sky == 4 && tinted()) ? 0x4DA6EA : cool;
if (d.sky >= 0) {
w = dc.getTextWidthInPixels(temp, fVal) / S + 32;
sky(dc, d.sky, 125 - w / 2.0 + 13, 107);
txt(dc, 125 - w / 2.0 + 32, 95, fVal, wet, temp, left);
} else {
txt(dc, 125, 95, fVal, cool, temp, mid);
}
cell(dc, 227, 73, ["STEPS", d.steps, 2], mid);
cell(dc, 329, 73, d.sun, mid);
strides(dc, 132, d.stepPct);
var t = d.hour + ":" + d.min;
w = dc.getTextWidthInPixels(t, fTime) / S;
var x = 227 - w / 2.0;
if (d.sec != null) {
x -= 23;
txt(dc, x + w + (S < 0.5 ? 10 : 7), 228, fVal, P[2], d.sec, left);
}
txt(dc, x, 153, fTime, P[0], t, left);
energy(dc, 270, d.energy);
cell(dc, 125, 287, [d.altName, d.alt, 0], mid);
cell(dc, 227, 287, [d.airName, d.baro, 0], mid);
var cell3 = low(d) ? powerColor(d) : grey;
P[6] = grey;
battery(dc, d, 313, 287);
txt(dc, 329, 309, fVal, cell3, d.days, mid);
spark(dc, 125, 340, 68, 10, d.climb, P[2]);
spark(dc, 227, 340, 68, 10, d.air, P[2]);
spark(dc, 329, 340, 68, 10, d.drain, low(d) ? powerColor(d) : P[2]);
dc.setColor(P[7], Graphics.COLOR_TRANSPARENT);
for (var i = 0; i < d.beats.length; i++) {
var h = d.beats[i];
if (h != null) {
var hh = px(3 + 27 * h);
dc.fillRectangle(px(108 + i * 6), px(390) - hh, px(4), hh);
}
}
w = dc.getTextWidthInPixels(d.heart, fVal) / S + 30;
heart(dc, 227 - w / 2.0 + 11, 409, P[7]);
txt(dc, 227 - w / 2.0 + 30, 398, fVal, P[0], d.heart, left);
}
function gauge(dc, x, y, r, pct, color) {
dc.setPenWidth(pen(5));
dc.setColor(P[3], Graphics.COLOR_TRANSPARENT);
dc.drawCircle(px(x), px(y), px(r));
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
if (pct != null && pct >= 1.0) {
dc.drawCircle(px(x), px(y), px(r));
} else if (pct != null && pct > 0.01) {
var end = 90.0 - 360.0 * pct;
dc.drawArc(px(x), px(y), px(r), Graphics.ARC_CLOCKWISE, 90, end < 0 ? end + 360 : end);
}
dc.setPenWidth(1);
}
function feet(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
for (var i = -1; i < 2; i += 2) {
var fx = x + i * 7;
var fy = y - i * 5;
dc.fillCircle(px(fx), px(fy - 5), px(5));
dc.fillPolygon([[px(fx - 5), px(fy - 5)], [px(fx + 5), px(fy - 5)], [px(fx + 3), px(fy + 3)], [px(fx - 3), px(fy + 3)]]);
dc.fillCircle(px(fx), px(fy + 8), px(3.4));
}
}
function horizon(dc, x, y, up) {
dc.setColor(P[4], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y + 7), px(8));
dc.setPenWidth(pen(2.4));
for (var i = -1; i < 2; i += 2) {
dc.drawLine(px(x + i * 10), px(y + 1), px(x + i * 13), px(y - 2));
}
dc.drawLine(px(x), px(y - 13), px(x), px(y - 4));
var tip = up ? y - 13 : y - 4;
var tail = up ? y - 9 : y - 8;
dc.drawLine(px(x - 4), px(tail), px(x), px(tip));
dc.drawLine(px(x + 4), px(tail), px(x), px(tip));
dc.setPenWidth(1);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x - 10), px(y + 7), px(20), px(10));
rule(dc, x - 15, x + 15, y + 9, 2.4, P[4]);
}
function drawSorts(dc, d) {}
function filled(spots, from, to) {
var out = [];
for (var i = from; i < to && i < spots.length; i++) {
if (spots[i] != null) { out.push(spots[i]); }
}
return out;
}
function above(dc, d, x, spot) {
var w = dc.getTextWidthInPixels(spot[1], fVal) / S + 38;
symbol(dc, d, spot[0], x - w / 2.0 + 14, 111);
txt(dc, x - w / 2.0 + 38, 101, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_LEFT);
hot.push([x, 111, spot[0]]);
}
function below(dc, d, x, spot) {
var id = spot[0];
var w = dc.getTextWidthInPixels(spot[1], fVal) / S;
hot.push([x, 330, id]);
if (id == 5 || (id == 7 && w < 62)) {
if (id == 5) { bars(dc, x - (x == 227 ? 44 : 33), x == 227 ? 13 : 10, d.beats); }
else { spark(dc, x, 296, 66, 36, d.climb, P[1]); }
w += 29;
x = lean(x, w);
symbol(dc, d, id, x - w / 2.0 + 10, 361);
txt(dc, x - w / 2.0 + 29, 350, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_LEFT);
return;
}
if (id == 4 || id == 8 || id == 9 || id == 12 || id == 13 || id == 14) {
gauge(dc, x, 310, 28, spot[2], tint(d, id));
}
symbol(dc, d, id, x, 310);
txt(dc, lean(x, w), 350, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_CENTER);
}
function lean(x, w) {
if (x - w / 2.0 < 90) { return 90 + w / 2.0; }
return x + w / 2.0 > 368 ? 368 - w / 2.0 : x;
}
function bars(dc, x, n, beats) {
dc.setColor(P[7], Graphics.COLOR_TRANSPARENT);
if (beats.length < 40) { return; }
for (var b = 0; b < n; b++) {
var sum = 0.0;
var got = 0;
for (var j = 0; j < 3; j++) {
var v = beats[40 - n * 3 + b * 3 + j];
if (v != null) { sum += v; got += 1; }
}
if (got > 0) {
var h = px(3 + 47 * sum / got);
dc.fillRectangle(px(x + b * 7), px(338) - h, px(4), h);
}
}
}
function tint(d, id) {
if (id < 4 || id == 9) { return P[4]; }
if (id == 4 || id == 11 || id == 12 || id == 13) { return P[5]; }
if (id == 5 || id == 10) { return P[7]; }
if (id == 8) { return P[8]; }
return id == 14 ? powerColor(d) : P[1];
}
function symbol(dc, d, id, x, y) {
var c = tint(d, id);
var i = 0;
if (id <= 3) { horizon(dc, x, y, id == 1 ? d.rising : id == 2); return; }
if (id == 4) { feet(dc, x, y, c); return; }
if (id == 5) { heart(dc, x, y, c); return; }
if (id == 6 && d.sky >= 0) { sky(dc, d.sky, x, y + 2); return; }
if (id == 8) { person(dc, x, y - 1, c); return; }
if (id == 14) { battery(dc, d, x - 15, y - 7); return; }
dc.setColor(c, Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2.6));
if (id == 6) {                     
dc.fillCircle(px(x), px(y + 7), px(5));
dc.fillRectangle(px(x - 2), px(y - 11), px(4), px(16));
} else if (id == 7) {              
dc.fillPolygon([[px(x - 14), px(y + 9)], [px(x - 3), px(y - 9)], [px(x + 8), px(y + 9)]]);
dc.fillPolygon([[px(x + 1), px(y + 9)], [px(x + 7), px(y - 2)], [px(x + 14), px(y + 9)]]);
} else if (id == 9) {              
var z = [-14, 0, -9, -5, -5, 5, -1, -10, 4, 10, 8, -5, 11, 0, 14, 0];
for (i = 0; i < 14; i += 2) {
dc.drawLine(px(x + z[i]), px(y + z[i + 1]), px(x + z[i + 2]), px(y + z[i + 3]));
}
} else if (id == 10) {             
dc.fillCircle(px(x), px(y + 4), px(8));
dc.fillPolygon([[px(x - 8), px(y + 3)], [px(x - 6), px(y - 4)], [px(x + 1), px(y - 13)], [px(x + 3), px(y - 6)], [px(x + 7), px(y - 2)], [px(x + 8), px(y + 3)]]);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y + 7), px(3.6));
dc.fillPolygon([[px(x - 3), px(y + 6)], [px(x), px(y)], [px(x + 3), px(y + 6)]]);
} else if (id == 11) {             
dc.fillCircle(px(x), px(y - 4), px(8));
dc.fillPolygon([[px(x - 7), px(y - 1)], [px(x + 7), px(y - 1)], [px(x), px(y + 12)]]);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - 4), px(3));
} else if (id == 12) {             
for (i = 0; i < 3; i++) {
rule(dc, x - 12 + i * 8, x - 3 + i * 8, y + 9 - i * 8, 2.8, c);
dc.fillRectangle(px(x - 5 + i * 8), px(y + 1 - i * 8), pen(2.8), px(9));
}
} else if (id == 13) {             
dc.drawCircle(px(x), px(y + 2), px(9));
dc.drawLine(px(x), px(y + 2), px(x + 4), px(y - 3));
dc.fillRectangle(px(x - 4), px(y - 12), px(8), pen(3));
} else {                           
dc.fillRectangle(px(x - 12), px(y - 9), px(24), px(15));
dc.fillPolygon([[px(x - 7), px(y + 5)], [px(x + 1), px(y + 5)], [px(x - 7), px(y + 12)]]);
}
dc.setPenWidth(1);
}
function drawNight(dc, d) {
var mid = Graphics.TEXT_JUSTIFY_CENTER;
var date = d.dow + " " + d.day;
var n = d.icons.length * 24;
var w = dc.getTextWidthInPixels(date, fVal) / S;
txt(dc, 227 - n / 2.0, 92, fVal, P[1], date, mid);
icons(dc, d, 227 + (w - n) / 2.0 + 20, 104);
txt(dc, 227, big ? 151 : 167, fTime, P[0], d.hour + ":" + d.min, mid);
cell(dc, 163, 330, d.sun, mid);
if (low(d)) {
battery(dc, d, 275, 329);
txt(dc, 291, 352, fVal, powerColor(d), d.battery.toNumber() + "%", mid);
} else {
heart(dc, 291, 338, P[7]);
txt(dc, 291, 352, fVal, P[0], d.heart, mid);
}
}
function drawRest(dc, d) {}

return function(fn,s,p,ft,dc,d){S=s;P=p;big=d.hour.length==1;fTime=ft;fVal="Value";fLbl="Label";({drawGalley,drawNight})[fn](dc,d)}})(G), NEW = (function(Graphics){var PAD = 10;
var DUSK = 0xDB8A54;
var S = 1.0;
var P = [];         
var ramp = null;    
var night = false;  
var big = false;    
var hot = [];       
var fTime = null;
var fVal = null;
var fLbl = null;
function px(v) {
return (v * S + 0.5).toNumber();
}
function pen(v) {
var w = px(v);
return w < 1 ? 1 : w;
}
function txt(dc, x, y, font, color, s, just) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.drawText(px(x), px(y) - PAD, font, s, just);
}
function rule(dc, x0, x1, y, w, color) {
if (x1 <= x0) { return; }
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x0), px(y - w / 2.0), px(x1) - px(x0), pen(w));
}
function meter(dc, x0, x1, y, pct, color) {
rule(dc, x0, x1, y, 2, P[3]);
if (pct != null) {
var p = pct > 1.0 ? 1.0 : (pct < 0.0 ? 0.0 : pct);
rule(dc, x0, x0 + (x1 - x0) * p, y, 5, color);
}
}
function fade(c) {
var r = (c >> 16) & 255;
var g = (c >> 8) & 255;
var b = c & 255;
var grey = r * 0.3 + g * 0.59 + b * 0.11;
r = ((r + grey) * 0.22).toNumber();
g = ((g + grey) * 0.22).toNumber();
b = ((b + grey) * 0.22).toNumber();
return (r << 16) | (g << 8) | b;
}
function roleColor(role) {
return role == 0 ? P[0] : P[3 + role];
}
function cell(dc, x, y, slot, just) {
if (slot == null) { return; }
txt(dc, x, y, fLbl, P[2], slot[0], just);
txt(dc, x, y + 22, fVal, roleColor(slot[2]), slot[1], just);
}
function icon(dc, kind, x, y) {
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2));
var cx = px(x);
var cy = px(y);
if (kind == 0) {           
dc.fillCircle(cx, cy, px(8));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(cx + px(5), cy - px(3), px(7));
} else if (kind == 1) {    
dc.drawCircle(cx, cy, px(7));
dc.drawLine(cx, cy, cx, cy - px(5));
dc.drawLine(cx, cy, cx + px(4), cy);
} else {                   
dc.drawRectangle(cx - px(5), cy - px(8), px(10), px(16));
dc.drawLine(cx - px(9), cy + px(8), cx + px(9), cy - px(8));
}
dc.setPenWidth(1);
}
function icons(dc, d, x, y) {
for (var i = 0; i < d.icons.length; i++) {
icon(dc, d.icons[i], x + i * 24, y);
}
}
function battery(dc, d, x, y) {
dc.setColor(powerColor(d), Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2));
dc.drawRectangle(px(x), px(y), px(28), px(15));
dc.fillRectangle(px(x + 29), px(y + 4), pen(3), px(7));
dc.fillRectangle(px(x + 4), px(y + 4), pen(20.0 * d.battery / 100.0), px(7));
dc.setPenWidth(1);
}
function low(d) {
return d.battery < 20;
}
function powerColor(d) {
return low(d) ? 0xFF4A17 : P[6];
}
function deg12(t) {
var a = 90.0 - t / 2.0;
while (a < 0) { a += 360.0; }
while (a >= 360) { a -= 360.0; }
return a;
}
function light(dc, c, r, rise, sunset, from, to, spent) {
var step = (sunset - rise) / 36.0;
for (var i = 0; i < 36; i++) {
var t0 = rise + step * i;
var t1 = t0 + step + (i < 35 ? 1.5 : 0);
if (t0 < from) { t0 = from; }
if (t1 > to) { t1 = to; }
if (t1 - t0 < 1.5) { continue; }
var ink = ramp == null ? P[4] : tone((i + 0.5) / 36.0);
dc.setColor(spent ? fade(ink) : ink, Graphics.COLOR_TRANSPARENT);
dc.drawArc(c, c, r, Graphics.ARC_CLOCKWISE, deg12(t0), deg12(t1));
}
}
function clockRing(dc, d) {
var c = px(227);
var r = px(217);
dc.setPenWidth(pen(2));
dc.setColor(P[3], Graphics.COLOR_TRANSPARENT);
dc.drawCircle(c, c, r);
if (d.rise != null && d.sunset != null) {
var set = d.sunset <= d.rise ? d.sunset + 1440 : d.sunset;
dc.setPenWidth(pen(5));
for (var k = -1; k < 2; k++) {
light(dc, c, r, d.rise + 1440 * k, set + 1440 * k, d.now - 720, d.now, true);
}
for (var m = -1; m < 2; m++) {
light(dc, c, r, d.rise + 1440 * m, set + 1440 * m, d.now, d.now + 720, false);
}
}
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(3));
for (var h = 0; h < 12; h++) {
var q = h * 0.5235988;
dc.drawLine(px(227 + 212 * Math.cos(q)), px(227 + 212 * Math.sin(q)),
px(227 + 222 * Math.cos(q)), px(227 + 222 * Math.sin(q)));
}
var a = RAD(deg12(d.now));
var x = c + r * Math.cos(a);
var y = c - r * Math.sin(a);
dc.fillCircle(x, y, px(12));
var c1 = P[0];
if (d.rise != null && d.sunset != null) {
c1 = ((d.now >= d.rise && d.now < d.sunset) || evening(d)) ? P[4] : P[1];
}
dc.setColor(c1, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(x, y, px(8));
dc.setPenWidth(1);
}
function drawIndex(dc, d) {}
function drawQuiet(dc, d) {
var left = Graphics.TEXT_JUSTIFY_LEFT;
var right = Graphics.TEXT_JUSTIFY_RIGHT;
txt(dc, 78, 92, fVal, P[0], d.dow + " " + d.day, left);
icons(dc, d, 238, 104);
if (low(d)) {
txt(dc, 376, 92, fVal, powerColor(d), d.battery.toNumber() + "%", right);
} else if (d.temp != null) {
txt(dc, 376, 92, fVal, P[1], d.temp, right);
}
txt(dc, 227, big ? 143 : 156, fTime, P[0], d.hour + ":" + d.min, Graphics.TEXT_JUSTIFY_CENTER);
rule(dc, 78, 376, 313, 2, P[3]);
if (d.rise != null && d.sunset != null && d.sunset > d.rise) {
var p = 1.0 * (d.now - d.rise) / (d.sunset - d.rise);
var up = p >= 0 && p <= 1;
p = p < 0 ? 0.0 : (p > 1 ? 1.0 : p);
var x = 78 + 298.0 * p;
rule(dc, 78, x, 313, 5, fade(P[4]));
rule(dc, x, 376, 313, 5, P[4]);
if (up) {
dc.setColor(P[4], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(313), px(9));
}
txt(dc, 78, 336, fVal, P[1], d.riseText, left);
txt(dc, 376, 336, fVal, P[1], d.setText, right);
}
}
function drawStack(dc, d) {
var left = Graphics.TEXT_JUSTIFY_LEFT;
var right = Graphics.TEXT_JUSTIFY_RIGHT;
mood(d);
clockRing(dc, d);
txt(dc, 297, 77, fTime, P[0], d.hour, right);
txt(dc, 297, 234, fTime, P[1], d.min, right);
cell(dc, 319, 127, [d.dow, d.day, 0], left);
rule(dc, 319, 405, 188, 2, P[3]);
cell(dc, 319, 205, d.slots[3], left);
rule(dc, 319, 405, 266, 2, P[3]);
if (low(d)) {
battery(dc, d, 319, 283);
txt(dc, 319, 305, fVal, powerColor(d), d.battery.toNumber() + "%", left);
} else {
cell(dc, 319, 283, d.slots[4], left);
}
icons(dc, d, 327, 106);
}
function tinted() {
return P[4] != P[0];
}
function evening(d) {
var since = d.now - d.sunset;
if (since < 0) { since += 1440; }
return since <= 120;
}
function mix(a, b, k) {
var r = (a >> 16) & 255;
var g = (a >> 8) & 255;
var l = a & 255;
r = (r + (((b >> 16) & 255) - r) * k).toNumber();
g = (g + (((b >> 8) & 255) - g) * k).toNumber();
l = (l + ((b & 255) - l) * k).toNumber();
return (r << 16) | (g << 8) | l;
}
function tone(p) {
for (var i = 1; i < ramp.length; i++) {
if (p <= ramp[i][0]) {
var a = ramp[i - 1];
var b = ramp[i];
return mix(a[1], b[1], (p - a[0]) / (b[0] - a[0]));
}
}
return ramp[ramp.length - 1][1];
}
function mood(d) {
ramp = null;
if (!tinted() || d.rise == null || d.sunset == null || d.sunset <= d.rise) { return; }
var sun = P[4];
if (sun == 0xFF4A17) {
ramp = [[0.0, 0xC97B66], [0.2, 0xE0A469], [0.5, 0xF0D3A6],
[0.75, 0xE6A25E], [0.92, 0xDC7748], [1.0, DUSK]];
} else {               
ramp = [[0.0, sun], [0.5, mix(sun, P[0], 0.6)], [0.88, sun], [1.0, DUSK]];
}
if (d.now >= d.rise && d.now < d.sunset) {
sun = tone(1.0 * (d.now - d.rise) / (d.sunset - d.rise));
} else {
sun = evening(d) ? DUSK : ramp[0][1];
}
P = [P[0], P[1], P[2], P[3], sun, P[5], P[6], P[7], P[8]];
}
function sky(dc, kind, x, y) {
dc.setPenWidth(pen(2));
if (kind == 0 || kind == 2) {
var sx = kind == 2 ? x + 6 : x;
var sy = kind == 2 ? y - 5 : y;
dc.setColor(P[4], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(sx), px(sy), px(5));
for (var i = 0; i < 8; i++) {
var a = i * 0.7854;
dc.drawLine(px(sx + 8 * Math.cos(a)), px(sy + 8 * Math.sin(a)),
px(sx + 11 * Math.cos(a)), px(sy + 11 * Math.sin(a)));
}
if (kind == 0) { dc.setPenWidth(1); return; }
} else if (kind == 1) {
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y), px(9));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x + 5), px(y - 3), px(8));
dc.setPenWidth(1);
return;
}
var up = kind > 3 ? 3 : 0;
if (kind == 2) {           
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y), px(10));
}
dc.setColor(P[1], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - up), px(7));
dc.fillCircle(px(x - 7), px(y + 3 - up), px(5));
dc.fillCircle(px(x + 7), px(y + 3 - up), px(5));
dc.fillRectangle(px(x - 7), px(y + 1 - up), px(14), px(7));
for (var j = -1; j < 2; j++) {
if (kind == 4) {
dc.setPenWidth(pen(2.6));
dc.setColor(tinted() ? 0x4DA6EA : P[1], Graphics.COLOR_TRANSPARENT);
dc.drawLine(px(x + j * 6 + 1), px(y + 7), px(x + j * 6 - 2), px(y + 13));
}
if (kind == 5) { dc.fillCircle(px(x + j * 6), px(y + 10), pen(1.6)); }
}
dc.setPenWidth(1);
}
function heart(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x - 5), px(y - 3), px(5.5));
dc.fillCircle(px(x + 5), px(y - 3), px(5.5));
dc.fillPolygon([[px(x - 10), px(y - 1)], [px(x), px(y - 5)], [px(x + 10), px(y - 1)], [px(x), px(y + 10)]]);
}
function spark(dc, x, y, w, h, a, color) {
var n = a.length;
if (n < 2) {
rule(dc, x - w / 2.0, x + w / 2.0, y + h / 2.0, 2, P[3]);
return;
}
var x0 = x - w / 2.0;
var step = 1.0 * w / (n - 1);
dc.setPenWidth(pen(2));
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
for (var i = 1; i < n; i++) {
dc.drawLine(px(x0 + step * (i - 1)), px(y + h * (1 - a[i - 1])),
px(x0 + step * i), px(y + h * (1 - a[i])));
}
dc.setPenWidth(1);
dc.setColor(P[0], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x0 + w), px(y + h * (1 - a[n - 1])), px(3));
}
function strides(dc, y, pct) {
for (var i = 0; i < 40; i++) {
var x = 47.4 + i * 8.75 + (i / 10).toNumber() * 4.2;    
var on = pct != null && pct * 40 >= i + 0.5;
rule(dc, x, x + 5.2, y, on ? 5 : 3, on ? P[5] : P[3]);
}
}
function energy(dc, y, pct) {
if (pct == null) {
rule(dc, 34, 420, y, 2, P[3]);
return;
}
person(dc, 42, y, P[8]);
rule(dc, 60, 420, y, 2, P[3]);
rule(dc, 60, 60 + 360 * pct, y, 4, P[8]);
}
function person(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - 5), px(4));      
dc.fillCircle(px(x), px(y + 8), px(8));
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x - 9), px(y + 8), px(18), px(10));
}
function drawGalley(dc, d) {}
function gauge(dc, x, y, r, pct, color) {
dc.setPenWidth(pen(5));
dc.setColor(P[3], Graphics.COLOR_TRANSPARENT);
dc.drawCircle(px(x), px(y), px(r));
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
if (pct != null && pct >= 1.0) {
dc.drawCircle(px(x), px(y), px(r));
} else if (pct != null && pct > 0.01) {
var end = 90.0 - 360.0 * pct;
dc.drawArc(px(x), px(y), px(r), Graphics.ARC_CLOCKWISE, 90, end < 0 ? end + 360 : end);
}
dc.setPenWidth(1);
}
function feet(dc, x, y, color) {
dc.setColor(color, Graphics.COLOR_TRANSPARENT);
for (var i = -1; i < 2; i += 2) {
var fx = x + i * 7;
var fy = y - i * 5;
dc.fillCircle(px(fx), px(fy - 5), px(5));
dc.fillPolygon([[px(fx - 5), px(fy - 5)], [px(fx + 5), px(fy - 5)], [px(fx + 3), px(fy + 3)], [px(fx - 3), px(fy + 3)]]);
dc.fillCircle(px(fx), px(fy + 8), px(3.4));
}
}
function horizon(dc, x, y, up) {
dc.setColor(P[4], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y + 7), px(8));
dc.setPenWidth(pen(2.4));
for (var i = -1; i < 2; i += 2) {
dc.drawLine(px(x + i * 10), px(y + 1), px(x + i * 13), px(y - 2));
}
dc.drawLine(px(x), px(y - 13), px(x), px(y - 4));
var tip = up ? y - 13 : y - 4;
var tail = up ? y - 9 : y - 8;
dc.drawLine(px(x - 4), px(tail), px(x), px(tip));
dc.drawLine(px(x + 4), px(tail), px(x), px(tip));
dc.setPenWidth(1);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillRectangle(px(x - 10), px(y + 7), px(20), px(10));
rule(dc, x - 15, x + 15, y + 9, 2.4, P[4]);
}
function drawSorts(dc, d) {
var mid = Graphics.TEXT_JUSTIFY_CENTER;
var left = Graphics.TEXT_JUSTIFY_LEFT;
var w = 0;
P = P.slice(0, 9);
var sea = P[4] == 0x8DEBDD;
var grey = (sea || P[4] == 0xFF4A17) ? 0x9DB0C0 : P[1];
mood(d);
if (sea) { P[4] = DUSK; }
clockRing(dc, d);
w = dc.getTextWidthInPixels(d.day, fVal) / S;
var n = d.icons.length * 24;
txt(dc, 227 - n / 2.0, 37, fVal, P[0], d.day, mid);
icons(dc, d, 227 + (w - n) / 2.0 + 18, 49);
for (var i = 0; i < 7; i++) {
dc.setColor(i == d.wday ? P[0] : P[3], Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(191 + i * 12), px(73), px(i == d.wday ? 4 : 2.6));
}
txt(dc, 227, 158, fTime, P[0], d.hour + ":" + d.min, mid);
hot = [];
P[6] = grey;
var top = filled(d.spots, 0, 2);
for (var a = 0; a < top.length; a++) {
above(dc, d, top.length == 1 ? 227 : (a == 0 ? 138 : 316), top[a]);
}
var low3 = filled(d.spots, 2, 5);
var c = low3.length;
for (var e = 0; e < c; e++) {
below(dc, d, c == 3 ? 120 + 107 * e : (c == 2 ? 160 + 134 * e : 227), low3[e]);
}
for (var g = 0; g < d.spots.length; g++) {
if (d.spots[g] != null && d.spots[g][0] == 14) { return; }    
}
w = dc.getTextWidthInPixels(d.days, fLbl) / S + 40;
battery(dc, d, 227 - w / 2.0, 400);
txt(dc, 227 - w / 2.0 + 40, 400, fLbl, powerColor(d), d.days, left);
}
function filled(spots, from, to) {
var out = [];
for (var i = from; i < to && i < spots.length; i++) {
if (spots[i] != null) { out.push(spots[i]); }
}
return out;
}
function above(dc, d, x, spot) {
var w = dc.getTextWidthInPixels(spot[1], fVal) / S + 38;
symbol(dc, d, spot[0], x - w / 2.0 + 14, 111);
txt(dc, x - w / 2.0 + 38, 101, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_LEFT);
hot.push([x, 111, spot[0]]);
}
function below(dc, d, x, spot) {
var id = spot[0];
var w = dc.getTextWidthInPixels(spot[1], fVal) / S;
hot.push([x, 330, id]);
if (id == 5 || (id == 7 && w < 62)) {
if (id == 5) { bars(dc, x - (x == 227 ? 44 : 33), x == 227 ? 13 : 10, d.beats); }
else { spark(dc, x, 296, 66, 36, d.climb, P[1]); }
w += 29;
x = lean(x, w);
symbol(dc, d, id, x - w / 2.0 + 10, 361);
txt(dc, x - w / 2.0 + 29, 350, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_LEFT);
return;
}
if (id == 4 || id == 8 || id == 9 || id == 12 || id == 13 || id == 14) {
gauge(dc, x, 310, 28, spot[2], tint(d, id));
}
symbol(dc, d, id, x, 310);
txt(dc, lean(x, w), 350, fVal, P[0], spot[1], Graphics.TEXT_JUSTIFY_CENTER);
}
function lean(x, w) {
if (x - w / 2.0 < 90) { return 90 + w / 2.0; }
return x + w / 2.0 > 368 ? 368 - w / 2.0 : x;
}
function bars(dc, x, n, beats) {
dc.setColor(P[7], Graphics.COLOR_TRANSPARENT);
if (beats.length < 40) { return; }
for (var b = 0; b < n; b++) {
var sum = 0.0;
var got = 0;
for (var j = 0; j < 3; j++) {
var v = beats[40 - n * 3 + b * 3 + j];
if (v != null) { sum += v; got += 1; }
}
if (got > 0) {
var h = px(3 + 47 * sum / got);
dc.fillRectangle(px(x + b * 7), px(338) - h, px(4), h);
}
}
}
function tint(d, id) {
if (id < 4 || id == 9) { return P[4]; }
if (id == 4 || id == 11 || id == 12 || id == 13) { return P[5]; }
if (id == 5 || id == 10) { return P[7]; }
if (id == 8) { return P[8]; }
return id == 14 ? powerColor(d) : P[1];
}
function symbol(dc, d, id, x, y) {
var c = tint(d, id);
var i = 0;
if (id <= 3) { horizon(dc, x, y, id == 1 ? d.rising : id == 2); return; }
if (id == 4) { feet(dc, x, y, c); return; }
if (id == 5) { heart(dc, x, y, c); return; }
if (id == 6 && d.sky >= 0) { sky(dc, d.sky, x, y + 2); return; }
if (id == 8) { person(dc, x, y - 1, c); return; }
if (id == 14) { battery(dc, d, x - 15, y - 7); return; }
dc.setColor(c, Graphics.COLOR_TRANSPARENT);
dc.setPenWidth(pen(2.6));
if (id == 6) {                     
dc.fillCircle(px(x), px(y + 7), px(5));
dc.fillRectangle(px(x - 2), px(y - 11), px(4), px(16));
} else if (id == 7) {              
dc.fillPolygon([[px(x - 14), px(y + 9)], [px(x - 3), px(y - 9)], [px(x + 8), px(y + 9)]]);
dc.fillPolygon([[px(x + 1), px(y + 9)], [px(x + 7), px(y - 2)], [px(x + 14), px(y + 9)]]);
} else if (id == 9) {              
var z = [-14, 0, -9, -5, -5, 5, -1, -10, 4, 10, 8, -5, 11, 0, 14, 0];
for (i = 0; i < 14; i += 2) {
dc.drawLine(px(x + z[i]), px(y + z[i + 1]), px(x + z[i + 2]), px(y + z[i + 3]));
}
} else if (id == 10) {             
dc.fillCircle(px(x), px(y + 4), px(8));
dc.fillPolygon([[px(x - 8), px(y + 3)], [px(x - 6), px(y - 4)], [px(x + 1), px(y - 13)], [px(x + 3), px(y - 6)], [px(x + 7), px(y - 2)], [px(x + 8), px(y + 3)]]);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y + 7), px(3.6));
dc.fillPolygon([[px(x - 3), px(y + 6)], [px(x), px(y)], [px(x + 3), px(y + 6)]]);
} else if (id == 11) {             
dc.fillCircle(px(x), px(y - 4), px(8));
dc.fillPolygon([[px(x - 7), px(y - 1)], [px(x + 7), px(y - 1)], [px(x), px(y + 12)]]);
dc.setColor(0x000000, Graphics.COLOR_TRANSPARENT);
dc.fillCircle(px(x), px(y - 4), px(3));
} else if (id == 12) {             
for (i = 0; i < 3; i++) {
rule(dc, x - 12 + i * 8, x - 3 + i * 8, y + 9 - i * 8, 2.8, c);
dc.fillRectangle(px(x - 5 + i * 8), px(y + 1 - i * 8), pen(2.8), px(9));
}
} else if (id == 13) {             
dc.drawCircle(px(x), px(y + 2), px(9));
dc.drawLine(px(x), px(y + 2), px(x + 4), px(y - 3));
dc.fillRectangle(px(x - 4), px(y - 12), px(8), pen(3));
} else {                           
dc.fillRectangle(px(x - 12), px(y - 9), px(24), px(15));
dc.fillPolygon([[px(x - 7), px(y + 5)], [px(x + 1), px(y + 5)], [px(x - 7), px(y + 12)]]);
}
dc.setPenWidth(1);
}
function drawNight(dc, d) {}
function drawRest(dc, d) {}

return function(fn,s,p,ft,dc,d){S=s;P=p;big=d.hour.length==1;fTime=ft;fVal="Value";fLbl="Label";({drawSorts,drawQuiet,drawStack})[fn](dc,d)}})(G);
  var COLORS = [[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xF4F1EA,0xF4F1EA,0xB5B0A6,0xF4F1EA,0xB5B0A6],[0xC9C5BC,0x949087,0x8A857C,0x3B3934,0xC9C5BC,0x949087,0x949087,0x949087,0x949087],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xFF4A17,0x5AA9F5,0x9DB0C0,0xE8583A,0x74CFE0],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xE8C58E,0xD9683C,0xE8C58E,0xE8583A,0xE8C58E],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0x8DEBDD,0x1FA3C4,0x8DEBDD,0xE8583A,0x6FDCCF],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xE5763F,0x4FD8CF,0xE5763F,0xE8583A,0xE5763F],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xFFC814,0xFF4A17,0x2FA8FF,0xE8583A,0x2FA8FF],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xE9B77A,0xC65A35,0x7FA377,0xE8583A,0x7FA377],[0xF4F1EA,0xB5B0A6,0x9A958B,0x4A4741,0xF2D9A6,0x5FB3C9,0x7C8FE0,0xE8583A,0x7C8FE0]], PAL = ["Paper", "Graphite", "Signal", "Desert", "Caribbean", "Desert + Caribbean", "Bright", "Redwood", "Coast"], NIGHT = [0xD0523A,0xA8422F,0x9A3D2C,0x4A1E16,0xD0523A,0xD0523A,0xA8422F,0xD0523A,0xA8422F], TYPE = {"908":{"TimeGalley":{"48":[1,1,157,204,-2,13,146],"49":[160,1,157,200,-2,13,146],"50":[319,1,157,200,-2,13,146],"51":[1,207,157,204,-2,13,146],"52":[160,207,157,200,-2,13,146],"53":[319,207,157,200,-2,17,146],"54":[1,413,157,204,-2,13,146],"55":[160,413,157,196,-2,17,146],"56":[319,413,157,204,-2,13,146],"57":[1,619,157,204,-2,13,146],"58":[160,619,81,149,-2,36,70]},"TimeNight":{"48":[1,827,191,247,-2,15,179],"49":[194,827,191,242,-2,15,179],"50":[1,1076,191,242,-2,15,179],"51":[194,1076,191,247,-2,15,179],"52":[1,1325,191,242,-2,15,179],"53":[194,1325,191,242,-2,20,179],"54":[1,1569,191,247,-2,15,179],"55":[194,1569,191,237,-2,20,179],"56":[1,1818,191,247,-2,15,179],"57":[194,1818,191,247,-2,15,179],"58":[387,1818,97,180,-2,43,85]},"TimeNightBig":{"48":[1,2069,240,311,-2,16,225],"49":[243,2069,240,305,-2,16,225],"50":[1,2382,240,305,-2,16,225],"51":[243,2382,240,311,-2,16,225],"52":[1,2695,240,305,-2,16,225],"53":[243,2695,240,304,-2,23,225],"54":[1,3002,240,311,-2,16,225],"55":[243,3002,240,298,-2,23,225],"56":[1,3315,240,311,-2,16,225],"57":[243,3315,240,311,-2,16,225],"58":[1,3628,122,226,-2,51,107]},"Value":{"65":[1,3858,47,52,-1,9,44],"66":[50,3858,47,52,-1,9,44],"67":[99,3858,51,54,-1,8,48],"68":[152,3858,51,52,-1,9,48],"69":[205,3858,47,52,-1,9,44],"70":[254,3858,44,52,-1,9,41],"71":[300,3858,55,54,-1,8,52],"72":[357,3858,51,52,-1,9,48],"73":[410,3858,21,52,-1,9,18],"74":[433,3858,36,53,-1,9,33],"75":[1,3914,47,52,-1,9,44],"76":[50,3914,40,52,-1,9,37],"77":[92,3914,59,52,-1,9,56],"78":[153,3914,51,52,-1,9,48],"79":[206,3914,55,54,-1,8,52],"80":[263,3914,47,52,-1,9,44],"81":[312,3914,55,56,-1,8,52],"82":[369,3914,51,52,-1,9,48],"83":[422,3914,47,54,-1,8,44],"84":[1,3972,44,52,-1,9,41],"85":[47,3972,51,53,-1,9,48],"86":[100,3972,47,52,-1,9,44],"87":[149,3972,66,52,-1,9,63],"88":[217,3972,47,52,-1,9,44],"89":[266,3972,47,52,-1,9,44],"90":[315,3972,44,52,-1,9,41],"48":[361,3972,40,51,-1,11,37],"49":[403,3972,40,50,-1,11,37],"50":[445,3972,40,50,-1,11,37],"51":[1,4027,40,51,-1,11,37],"52":[43,4027,40,50,-1,11,37],"53":[85,4027,40,51,-1,11,37],"54":[127,4027,40,51,-1,11,37],"55":[169,4027,40,50,-1,11,37],"56":[211,4027,40,51,-1,11,37],"57":[253,4027,40,51,-1,11,37],"58":[295,4027,21,38,-1,23,18],"46":[318,4027,21,10,-1,51,18],"37":[341,4027,62,51,-1,11,59],"176":[405,4027,29,50,-1,11,26],"45":[436,4027,25,23,-1,38,22],"107":[463,4027,37,52,-1,9,33],"100":[1,4081,40,53,-1,9,37],"193":[43,4081,47,65,-1,0,44],"201":[92,4081,47,65,-1,0,44],"214":[141,4081,55,65,-1,0,52],"197":[198,4081,47,68,-1,0,44],"216":[247,4081,55,54,-1,8,52],"346":[304,4081,47,66,-1,0,44],"32":[353,4081,19,1,0,60,18]},"Label":{"65":[1,4153,29,31,-1,9,28],"66":[32,4153,29,32,-1,9,28],"67":[63,4153,31,33,-1,8,30],"68":[96,4153,31,31,-1,9,30],"69":[129,4153,29,31,-1,9,28],"70":[160,4153,26,31,-1,9,25],"71":[188,4153,33,33,-1,8,32],"72":[223,4153,31,31,-1,9,30],"73":[1,4188,13,31,-1,9,12],"74":[16,4188,22,32,-1,9,21],"75":[40,4188,29,31,-1,9,28],"76":[71,4188,24,31,-1,9,23],"77":[97,4188,35,31,-1,9,34],"78":[134,4188,31,31,-1,9,30],"79":[167,4188,33,33,-1,8,32],"80":[202,4188,29,31,-1,9,28],"81":[1,4223,33,34,-1,8,32],"82":[36,4223,31,31,-1,9,30],"83":[69,4223,29,33,-1,8,28],"84":[100,4223,26,31,-1,9,25],"85":[128,4223,31,32,-1,9,30],"86":[161,4223,29,31,-1,9,28],"87":[192,4223,40,31,-1,9,39],"88":[1,4259,29,31,-1,9,28],"89":[32,4259,29,31,-1,9,28],"90":[63,4259,26,31,-1,9,25],"48":[91,4259,24,31,-1,10,23],"49":[117,4259,24,30,-1,10,23],"50":[143,4259,24,30,-1,10,23],"51":[169,4259,24,31,-1,10,23],"52":[195,4259,24,30,-1,10,23],"53":[221,4259,24,31,-1,10,23],"54":[1,4292,24,31,-1,10,23],"55":[27,4292,24,30,-1,10,23],"56":[53,4292,24,31,-1,10,23],"57":[79,4292,24,31,-1,10,23],"58":[105,4292,13,23,-1,17,12],"46":[120,4292,13,7,-1,33,12],"37":[135,4292,38,31,-1,10,37],"176":[175,4292,18,30,-1,10,17],"45":[195,4292,15,15,-1,25,14],"107":[212,4292,23,31,-1,9,21],"100":[1,4325,24,32,-1,9,23],"193":[27,4325,29,39,-1,1,28],"201":[58,4325,29,39,-1,1,28],"214":[89,4325,33,40,-1,1,32],"197":[124,4325,29,41,-1,0,28],"216":[155,4325,33,33,-1,8,32],"346":[190,4325,29,40,-1,1,28],"32":[221,4325,11,1,0,39,12]}},"454":{"TimeGalley":{"48":[1,1,81,104,-2,11,74],"49":[84,1,81,102,-2,11,74],"50":[167,1,81,102,-2,11,74],"51":[250,1,81,104,-2,11,74],"52":[333,1,81,102,-2,11,74],"53":[416,1,81,102,-2,13,74],"54":[1,107,81,104,-2,11,74],"55":[84,107,81,100,-2,13,74],"56":[167,107,81,104,-2,11,74],"57":[250,107,81,104,-2,11,74],"58":[333,107,42,76,-2,23,35]},"TimeQuiet":{"48":[1,215,91,119,0,11,89],"49":[94,215,91,116,0,13,89],"50":[187,215,91,118,0,11,89],"51":[280,215,91,119,0,11,89],"52":[373,215,91,116,0,13,89],"53":[1,336,91,117,0,13,89],"54":[94,336,91,119,0,11,89],"55":[187,336,91,116,0,13,89],"56":[280,336,91,119,0,11,89],"57":[373,336,91,119,0,11,89],"58":[1,457,54,85,0,27,52]},"TimeStack":{"48":[1,546,111,147,0,11,109],"49":[114,546,111,142,0,14,109],"50":[227,546,111,145,0,11,109],"51":[340,546,111,147,0,11,109],"52":[1,695,111,142,0,14,109],"53":[114,695,111,144,0,14,109],"54":[227,695,111,147,0,11,109],"55":[340,695,111,142,0,14,109],"56":[1,844,111,147,0,11,109],"57":[114,844,111,147,0,11,109],"58":[227,844,67,104,0,31,65]},"Value":{"65":[1,995,25,27,-1,9,23],"66":[28,995,25,28,-1,9,23],"67":[55,995,27,27,-1,9,25],"68":[84,995,27,27,-1,9,25],"69":[113,995,25,27,-1,9,23],"70":[140,995,23,27,-1,9,21],"71":[165,995,28,27,-1,9,26],"72":[195,995,27,27,-1,9,25],"73":[224,995,11,27,-1,9,9],"74":[1,1025,19,27,-1,9,17],"75":[22,1025,25,27,-1,9,23],"76":[49,1025,21,27,-1,9,19],"77":[72,1025,30,27,-1,9,28],"78":[104,1025,27,27,-1,9,25],"79":[133,1025,28,27,-1,9,26],"80":[163,1025,25,27,-1,9,23],"81":[190,1025,28,28,-1,9,26],"82":[220,1025,27,27,-1,9,25],"83":[1,1055,25,27,-1,9,23],"84":[28,1055,23,27,-1,9,21],"85":[53,1055,27,27,-1,9,25],"86":[82,1055,25,27,-1,9,23],"87":[109,1055,34,27,-1,9,32],"88":[145,1055,25,27,-1,9,23],"89":[172,1055,25,27,-1,9,23],"90":[199,1055,23,27,-1,9,21],"48":[224,1055,21,25,-1,11,19],"49":[1,1084,21,25,-1,11,19],"50":[24,1084,21,25,-1,11,19],"51":[47,1084,21,25,-1,11,19],"52":[70,1084,21,25,-1,11,19],"53":[93,1084,21,25,-1,11,19],"54":[116,1084,21,25,-1,11,19],"55":[139,1084,21,25,-1,11,19],"56":[162,1084,21,25,-1,11,19],"57":[185,1084,21,25,-1,11,19],"58":[208,1084,11,20,-1,16,9],"46":[221,1084,11,6,-1,30,9],"37":[1,1111,32,25,-1,11,30],"176":[35,1111,16,25,-1,11,14],"45":[53,1111,13,13,-1,23,11],"107":[68,1111,20,27,-1,9,17],"100":[90,1111,21,27,-1,9,19],"193":[113,1111,25,34,-1,2,23],"201":[140,1111,25,34,-1,2,23],"214":[167,1111,28,33,-1,3,26],"197":[197,1111,25,35,-1,1,23],"216":[224,1111,28,27,-1,9,26],"346":[1,1148,25,33,-1,3,23],"32":[28,1148,9,1,0,35,9]},"Label":{"65":[1,1185,16,17,-1,9,13],"66":[19,1185,15,17,-1,9,13],"67":[36,1185,16,17,-1,9,14],"68":[54,1185,16,17,-1,9,14],"69":[72,1185,15,17,-1,9,13],"70":[89,1185,14,17,-1,9,12],"71":[105,1185,18,17,-1,9,16],"72":[125,1185,16,17,-1,9,14],"73":[143,1185,8,17,-1,9,6],"74":[153,1185,12,17,-1,9,10],"75":[167,1185,16,17,-1,9,13],"76":[185,1185,13,17,-1,9,11],"77":[200,1185,19,17,-1,9,17],"78":[221,1185,16,17,-1,9,14],"79":[1,1204,18,17,-1,9,16],"80":[21,1204,15,17,-1,9,13],"81":[38,1204,18,18,-1,9,16],"82":[58,1204,16,17,-1,9,14],"83":[76,1204,15,17,-1,9,13],"84":[93,1204,14,17,-1,9,12],"85":[109,1204,16,17,-1,9,14],"86":[127,1204,15,17,-1,9,13],"87":[144,1204,21,17,-1,9,19],"88":[167,1204,15,17,-1,9,13],"89":[184,1204,16,17,-1,9,13],"90":[202,1204,14,17,-1,9,12],"48":[218,1204,13,16,-1,10,11],"49":[233,1204,13,16,-1,10,11],"50":[1,1224,13,16,-1,10,11],"51":[16,1224,13,16,-1,10,11],"52":[31,1224,13,16,-1,10,11],"53":[46,1224,13,16,-1,10,11],"54":[61,1224,13,16,-1,10,11],"55":[76,1224,13,16,-1,10,11],"56":[91,1224,13,16,-1,10,11],"57":[106,1224,13,16,-1,10,11],"58":[121,1224,8,13,-1,13,6],"46":[131,1224,8,5,-1,21,6],"37":[141,1224,20,16,-1,10,18],"176":[163,1224,10,16,-1,10,8],"45":[175,1224,9,9,-1,17,7],"107":[186,1224,13,17,-1,9,10],"100":[201,1224,13,17,-1,9,11],"193":[216,1224,16,21,-1,5,13],"201":[234,1224,15,21,-1,5,13],"214":[1,1247,18,21,-1,5,16],"197":[21,1247,16,22,-1,4,13],"216":[39,1247,18,17,-1,9,16],"346":[59,1247,15,21,-1,5,13],"32":[76,1247,6,1,0,25,6]}}};
  var BASE = document.currentScript ? document.currentScript.src.replace(/live\.js.*$/, '') : '/assets/products/set-solid/live/';
  var hex = function (c) { return '#' + ('00000' + c.toString(16)).slice(-6); };
  var sheets = {};
  function sheet(s) {
    if (!sheets[s]) {
      var im = new Image(); sheets[s] = { im: im, tint: {} };
      sheets[s].ready = new Promise(function (ok, no) { im.onload = ok; im.onerror = no; });
      im.src = BASE + 'type-' + s + '.png?v=1';
    }
    return sheets[s];
  }
  function tinted(s, c) {
    var h = sheet(s);
    if (!h.tint[c]) {
      if (Object.keys(h.tint).length > 40) h.tint = {};
      var k = document.createElement('canvas'); k.width = h.im.width; k.height = h.im.height;
      var x = k.getContext('2d'); x.drawImage(h.im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = hex(c); x.fillRect(0, 0, k.width, k.height); h.tint[c] = k;
    }
    return h.tint[c];
  }
  // Garmin's drawing calls, on a canvas
  function pencil(x, s) {
    var c = 0, w = 1;
    var dot = function (a, b, r) { x.beginPath(); x.arc(a, b, r, 0, 7); };
    var wide = function (t, f) { var n = 0, g = TYPE[s][f]; for (var i = 0; i < t.length; i++) { var v = g[t.charCodeAt(i)]; if (v) n += v[6]; } return n; };
    return {
      getTextWidthInPixels: function (t, f) { return wide(String(t), f); },
      setColor: function (v) { c = v; x.fillStyle = x.strokeStyle = hex(v); }, setPenWidth: function (v) { w = v; x.lineWidth = v; },
      drawText: function (a, b, f, t, j) {
        t = String(t); var g = TYPE[s][f], n = wide(t, f), k = tinted(s, c); a = Math.round(a - (j === 0 ? n : j === 1 ? Math.floor(n / 2) : 0));
        for (var i = 0; i < t.length; i++) { var v = g[t.charCodeAt(i)]; if (!v) continue; x.drawImage(k, v[0], v[1], v[2], v[3], a + v[4], b + v[5], v[2], v[3]); a += v[6]; }
      },
      fillRectangle: function (a, b, q, r) { x.fillRect(a, b, q, r); }, drawRectangle: function (a, b, q, r) { x.strokeRect(a, b, q, r); },
      drawLine: function (a, b, q, r) { x.beginPath(); x.moveTo(a, b); x.lineTo(q, r); x.stroke(); },
      drawCircle: function (a, b, r) { dot(a, b, r); x.stroke(); }, fillCircle: function (a, b, r) { dot(a, b, r); x.fill(); },
      fillPolygon: function (p) { x.beginPath(); p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.fill(); },
      drawArc: function (a, b, r, d, e, f) { x.beginPath(); x.arc(a, b, r, RAD(-e), RAD(-f)); x.stroke(); }
    };
  }
  // One made-up winter day, minute by minute
  function along(p, t) { for (var i = 1; i < p.length; i++) if (t <= p[i][0]) { var a = p[i - 1], b = p[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return p[p.length - 1][1]; }
  var RISE = 467, SET = 990, GOAL = 14850;
  var STEPS = [[0, 0], [400, 0], [430, 900], [470, 2100], [530, 7900], [609, 9507], [720, 10400], [770, 12300], [900, 12900], [1035, 13400], [1075, 14900], [1320, 16200], [1440, 16200]];
  var TEMP = [[0, 36], [430, 34], [609, 41], [840, 47], [990, 43], [1200, 39], [1440, 36]];
  var BODY = [[0, 52], [400, 88], [480, 84], [540, 58], [609, 44], [780, 38], [960, 30], [1080, 18], [1290, 12], [1440, 52]];
  var ALT = [[0, 243], [470, 243], [500, 420], [525, 510], [560, 300], [609, 243], [1035, 243], [1060, 330], [1080, 243], [1440, 243]];
  var AIR = [[0, 1019], [300, 1021], [609, 1024], [900, 1016], [1080, 1008], [1320, 1012], [1440, 1019]];
  function pulse(t) {
    t = (t + 1440) % 1440; var b = t < 400 || t > 1350 ? 50 : 62;
    b += 88 * Math.exp(-Math.pow((t - 505) / 24, 2)) + 66 * Math.exp(-Math.pow((t - 1055) / 17, 2)) + 26 * Math.exp(-Math.pow((t - 745) / 15, 2)) + 24 * Math.exp(-Math.pow((t - 600) / 14, 2));
    return b + 6 * Math.sin(t * .31) + 4 * Math.sin(t * .83);
  }
  function past(f, t, span, n) { var a = [], i; for (i = 0; i < n; i++) a.push(f(t - span + span * i / (n - 1))); var lo = Math.min.apply(0, a), hi = Math.max.apply(0, a); return a.map(function (v) { return hi - lo < 1 ? .5 : (v - lo) / (hi - lo); }); }
  function day(t) {
    t = t % 1440; var up = t >= RISE && t < SET, start = Math.abs(t - 609) < .01, q = start ? t : Math.floor(t / 15) * 15, h = Math.floor(q / 60), m = q % 60;
    var wrap = function (p) { return function (u) { return along(p, (u + 2880) % 1440); }; };
    var steps = Math.round(along(STEPS, t)), beats = [], i, temp = Math.round(along(TEMP, t)) + '°', heart = String(start ? 87 : Math.round(pulse(q))), en = along(BODY, t) / 100, next = up ? 'SET' : 'RISE', when = up ? '4:30' : '7:47';
    for (i = 0; i < 40; i++) beats.push(Math.max(0, Math.min(1, (pulse(t - 240 + 6 * i) - 46) / 106)));
    var late = t < 609 ? 'WED' : 'TUE';
    return { hour: String(h % 12 || 12), min: ('0' + m).slice(-2), now: t, sec: '25', dow: late, day: late === 'WED' ? '23' : '22', mon: 'DEC', wday: late === 'WED' ? 3 : 2, icons: [], battery: 82, days: '9d',
      rise: RISE, sunset: SET, riseText: '7:47', setText: '4:30', rising: !up, sky: !up ? (t > SET && t < 1200 ? 4 : 1) : t < 690 ? 2 : t < 800 ? 0 : t < 900 ? 2 : 3,
      temp: temp, hilo: '47° 34°', steps: String(steps), walk: String(steps), stepPct: steps / GOAL, sun: [next, when, 1], energy: en,
      altName: 'ALT', alt: String(Math.round(along(ALT, t))), airName: 'HPA', baro: String(Math.round(along(AIR, t))), climb: past(wrap(ALT), t, 240, 16), air: past(wrap(AIR), t, 720, 14), drain: [1, .97, .92, .9, .86, .8, .7, .66, .6, .55, .5], heart: heart, beats: beats,
      slots: [['TEMP', temp, 0], ['STEPS', String(steps), 2], ['ALT', '243', 0], ['HEART', heart, 0], [up ? 'SUNSET' : 'SUNRISE', when, 1], ['BODY', String(Math.round(en * 100)), 0]],
      spots: [[6, temp, null], [1, when, null], [4, String(steps), steps / GOAL], [5, heart, null], [8, String(Math.round(en * 100)), en]] };
  }
  // A full day from 10:09 round to 10:09. The night goes by faster.
  function clock(sec, from, to) {
    var pace = [[0, 609], [9.2, 1320], [12.2, 1800], [16, 2049]];
    if (from != null) return from + (sec / 9 % 1) * (to - from);
    return along(pace, sec % 16);
  }
  var SWAPS = [[0, [11, '4.2', null]], [2, [12, '12', .8]], [4, [9, '28', .28]], [1, [15, '3', null]], [3, [7, '243', null]], [2, [13, '96', .64]], [4, [14, '82%', .82]], [3, [10, '1840', null]],
    [0, null], [1, null], [2, null], [3, null], [4, null]];
  function look(face, sec, pick) {
    var d, i;
    if (face === 'galley') {
      var n = pick === 'night'; d = day(n ? clock(sec, 1320, 1795) : clock(sec)); var dark = n || d.now >= 1320 || d.now < 360;
      return { run: OUT, fn: dark ? 'drawNight' : 'drawGalley', type: dark ? (d.hour.length === 1 ? 'TimeNightBig' : 'TimeNight') : 'TimeGalley', p: dark ? NIGHT : COLORS[Math.max(0, PAL.indexOf(pick.charAt(0).toUpperCase() + pick.slice(1)))], d: d, scene: dark ? 1 : 0 };
    }
    if (face === 'sorts') {
      d = day(609); var home = d.spots.slice(), k = Math.floor(Math.max(0, sec - .35) / .95) % (SWAPS.length + 1);
      if (sec >= .35) for (i = 0; i <= k && i < SWAPS.length; i++) d.spots[SWAPS[i][0]] = SWAPS[i][1] || home[SWAPS[i][0]];
      return { run: NEW, fn: 'drawSorts', type: 'TimeGalley', p: COLORS[2], d: d, scene: sec < .35 ? -1 : k, still: true };
    }
    d = day(clock(sec));
    if (face === 'quiet') return { run: NEW, fn: 'drawQuiet', type: d.hour.length === 1 ? 'TimeStack' : 'TimeQuiet', p: COLORS[2], d: d, scene: 0 };
    var set = [2, 4, 3, 6, 5]; i = Math.floor(sec / 3.2) % set.length;
    return { run: NEW, fn: 'drawStack', type: 'TimeStack', p: COLORS[set[i]], d: d, scene: i };
  }
  function Face(box) {
    var me = this, cv = box.querySelector('canvas'), s = +cv.getAttribute('data-size') || 454, x, ghost, fade = 0, t0 = 0, last, raf = 0, name = box.getAttribute('data-face');
    cv.width = cv.height = s; x = cv.getContext('2d');
    me.on = false; me.box = box; me.pick = 'signal'; me.load = function () { return sheet(s).ready; };
    me.draw = function (sec, now) {
      var v = look(name, sec, me.pick), key = v.scene + '|' + me.pick;
      if (last !== undefined && last !== key) { ghost = ghost || document.createElement('canvas'); ghost.width = ghost.height = s; ghost.getContext('2d').drawImage(cv, 0, 0); fade = now; }
      else if (v.still && last === key && !fade) return;
      last = key; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, s, s);
      v.run(v.fn, s / 454, v.p.slice(), v.type, pencil(x, s), v.d);
      if (fade) { var a = 1 - (now - fade) / 320; if (a > 0) { x.globalAlpha = a; x.drawImage(ghost, 0, 0); x.globalAlpha = 1; } else fade = 0; }
    };
    function tick(now) { if (!me.on) return; if (!t0) t0 = now; me.draw((now - t0) / 1000, now); raf = requestAnimationFrame(tick); }
    me.play = function () {
      if (me.on) return; me.on = true;
      me.load().then(function () { if (!me.on) return; t0 = 0; last = undefined; fade = 0; box.classList.add('is-live'); box.setAttribute('aria-pressed', 'true'); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }, function () { me.on = false; });
    };
    me.stop = function () { me.on = false; cancelAnimationFrame(raf); box.classList.remove('is-live'); box.setAttribute('aria-pressed', 'false'); };
  }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'), all = [];
  document.querySelectorAll('.ss-live').forEach(function (box) {
    var f = new Face(box), kind = ''; all.push(f); box.face = f;
    var only = function () { all.forEach(function (o) { if (o !== f) o.stop(); }); f.play(); };
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !calm.matches) only(); });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') f.stop(); });
    box.addEventListener('pointerdown', function (e) { kind = e.pointerType; });
    box.addEventListener('click', function () { if (kind !== 'mouse' || calm.matches) { if (f.on) f.stop(); else only(); } kind = ''; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (v) { if (v[0].isIntersecting) f.load(); else if (f.on) f.stop(); }, { rootMargin: '80px' }).observe(box);
  });
  window.setSolid = { faces: all, pick: function (c) { all.forEach(function (f) { if (f.box.getAttribute('data-face') === 'galley') f.pick = c; }); } };
})();

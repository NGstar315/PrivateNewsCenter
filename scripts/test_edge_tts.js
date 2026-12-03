/*
 * scripts/test_edge_tts.js —— 探测 Edge TTS（Sec-MS-GEC v2 签名）
 * 用法：node scripts/test_edge_tts.js
 */
const WS = require('ws');
const crypto = require('crypto');
const fs = require('fs');

const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const WSS = 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
const GEC_VERSION = '2-143.0.3650.96';

const EDGE_COPYRIGHT = 'Copyright (C) Microsoft Corporation. All rights reserved.';
const SWAP_FIRST_WORD = { swappedWord: 0xEF0569FB, swappedSum: 0x76F50F34, swappedProduct: 0xC3EFEA97 };
const SWAP_SECOND_WORD = { swappedWord: 0xC31713DB, swappedSum: 0x1881CE3C, swappedProduct: 0x35BD1EC9 };
const MIX_FIRST_WORD = [0xCF98B111, 0x87085B9F, 0x12CEB96D, 0x257E1D83];
const MIX_SECOND_WORD = [0xA27416F5, 0xD38396FF, 0x7C932B89, 0xBFA49F69];

function swapHalves(v) { return ((v << 16) | (v >>> 16)) >>> 0; }
function swapTerm(word, key, m) {
  const sum = Math.imul(word, key) + Math.imul(swapHalves(word), m.swappedWord);
  const product = Math.imul(swapHalves(sum), m.swappedSum) >>> 0;
  return (Math.imul(swapHalves(product), m.swappedProduct) + product) >>> 0;
}
function swapAndMultiply(value, ms) {
  let v = value;
  for (const m of ms) v = Math.imul(swapHalves(v), m) >>> 0;
  return v;
}

function hashSecMsGecV2(input) {
  const message = Buffer.from(EDGE_COPYRIGHT + input, 'utf8');
  const digest = crypto.createHash('sha256').update(message).digest();
  const firstKey = (digest.readUInt32LE(0) | 1) >>> 0;
  const secondKey = (digest.readUInt32LE(4) | 1) >>> 0;
  const padded = Buffer.alloc(Math.ceil(message.length / 8) * 8);
  message.copy(padded);
  let swapSum = 0, lastSwap = 0, mix = 0, mixSum = 0;
  for (let off = 0; off < padded.length; off += 8) {
    const w1 = padded.readUInt32LE(off);
    const w2 = padded.readUInt32LE(off + 4);
    const s1 = swapTerm(w1, firstKey, SWAP_FIRST_WORD);
    lastSwap = swapTerm(w2, secondKey, SWAP_SECOND_WORD);
    swapSum = (swapSum + s1 + lastSwap) >>> 0;
    mix = swapAndMultiply(Math.imul(mix + w1, firstKey), MIX_FIRST_WORD);
    mixSum = (mixSum + mix) >>> 0;
    mix = swapAndMultiply(Math.imul(mix + w2, secondKey), MIX_SECOND_WORD);
    mixSum = (mixSum + mix) >>> 0;
  }
  const checksum = Buffer.alloc(8);
  checksum.writeUInt32LE(((lastSwap ^ mix) >>> 0), 0);
  checksum.writeUInt32LE(((swapSum ^ mixSum) >>> 0), 4);
  const hex = b => Buffer.from(b).toString('hex').toUpperCase();
  return hex(checksum) + '-' + hex(digest);
}

function gecParam() {
  let ticks = BigInt(Date.now()) * 10000n + 116444736000000000n;
  ticks = ticks - (ticks % 3000000000n); // 5 分钟
  return hashSecMsGecV2(ticks.toString() + TOKEN);
}

function uuid() { return crypto.randomUUID().replace(/-/g, ''); }

async function synth(text, voice) {
  const url = WSS + '?TrustedClientToken=' + TOKEN +
    '&Sec-MS-GEC=' + gecParam() +
    '&Sec-MS-GEC-Version=' + GEC_VERSION +
    '&ConnectionId=' + uuid();
  return new Promise((resolve, reject) => {
    const ws = new WS(url, {
      headers: {
        'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'Pragma': 'no-cache',
        'Cache-Control': 'no-cache',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0'
      }
    });
    const chunks = [];
    let done = false;
    const finish = (err, buf) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { ws.terminate(); } catch (_) {}
      err ? reject(err) : resolve(buf);
    };
    const timer = setTimeout(() => finish(new Error('timeout 20s')), 20000);
    ws.on('open', () => {
      const ts = new Date().toISOString();
      ws.send('X-Timestamp:' + ts + '\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n' +
        '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}');
      const ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='zh-CN'><voice name='" + voice + "'><prosody rate='0%'>" + text + '</prosody></voice></speak>';
      ws.send('X-RequestId:' + uuid() + '\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:' + ts + 'Z\r\nPath:ssml\r\n\r\n' + ssml);
    });
    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        const buf = Buffer.from(data);
        const len = buf.readUInt16BE(0);
        const header = buf.slice(2, 2 + len).toString();
        if (header.indexOf('Path:audio') >= 0) chunks.push(buf.slice(2 + len));
      } else {
        const s = data.toString();
        if (s.indexOf('Path:turn.end') >= 0) {
          if (!chunks.length) finish(new Error('turn.end but no audio'));
          else finish(null, Buffer.concat(chunks));
        }
      }
    });
    ws.on('error', (e) => finish(e));
    ws.on('close', () => { if (!chunks.length) finish(new Error('closed without audio')); });
  });
}

(async () => {
  console.log('探测 Edge TTS（v2 签名）…');
  try {
    const buf = await synth('这是一段语音合成测试。', 'zh-CN-XiaoxiaoNeural');
    fs.writeFileSync('_edge_test.mp3', buf);
    console.log('✅ 成功，音频 ' + buf.length + ' 字节，已写入 _edge_test.mp3');
  } catch (e) {
    console.error('❌ 失败：' + (e && e.message));
  }
})();

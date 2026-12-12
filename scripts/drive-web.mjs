// Drives the web app in headless Chrome over CDP (macOS Chrome path; set CHROME to override).
// Real mouse events are used on purpose: DOM .click() skips whatever overlays the page.
//   npx expo start --web --port 8081     (in another terminal)
//   node scripts/drive-web.mjs 1280 860 /tmp/vp click:997,257 wait:2000 shot:playing "eval:document.body.innerText"
// Args: <width> <height> <outPrefix> then steps: wait:ms | click:x,y | text:Label | shot:name | eval:js
// Set URL to open another route. Screenshots land at <outPrefix>-<name>.png; console errors print at the end.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [w, h, prefix, ...steps] = process.argv.slice(2);
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=9333', `--window-size=${w},${h}`, '--user-data-dir=' + prefix + '-profile', 'about:blank'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const tabs = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) pend.get(d.id)(d.result); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + d.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const clickAt = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: process.env.URL || 'http://127.0.0.1:8081/' });
await new Promise((r) => setTimeout(r, 9000));
for (const s of steps) {
  const [k, ...rest] = s.split(':'); const v = rest.join(':');
  if (k === 'wait') await new Promise((r) => setTimeout(r, +v));
  else if (k === 'click') { const [x, y] = v.split(',').map(Number); await clickAt(x, y); }
  else if (k === 'text') { const r = await send('Runtime.evaluate', { expression: `(()=>{const el=[...document.querySelectorAll('[role=button],button,div')].filter(e=>e.children.length<3&&e.textContent.trim()==='${v}').pop();if(!el)return 'none';const b=el.getBoundingClientRect();return b.x+b.width/2+','+(b.y+b.height/2)})()`, returnByValue: true }); const [x, y] = r.result.value.split(',').map(Number); console.log('text', v, r.result.value); await clickAt(x, y); }
  else if (k === 'shot') { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${prefix}-${v}.png`, Buffer.from(r.data, 'base64')); }
  else if (k === 'eval') { const r = await send('Runtime.evaluate', { expression: v, returnByValue: true }); console.log('eval', JSON.stringify(r.result.value)); }
}
console.log('LOGS', logs.filter((l) => !/DevTools|GPU stall/.test(l)).slice(0, 10).join('\n'));
ws.close(); chrome.kill();

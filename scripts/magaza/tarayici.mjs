/** Başsız Chrome'u DevTools protokolüyle süren küçük yardımcı (ek paket yok). iPhone ölçüleri ve güvenli alanıyla. */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const bekle = ms => new Promise(r => setTimeout(r, ms));

export async function tarayiciAc() {
  const klasor = mkdtempSync(join(tmpdir(), 'sd-chrome-'));
  const surec = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${klasor}`, '--hide-scrollbars',
    '--no-first-run', '--disable-background-networking', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const adres = await new Promise((coz, red) => {
    let cikti = '';
    surec.stderr.on('data', d => { cikti += d; const m = cikti.match(/ws:\/\/\S+/); if (m) coz(m[0]); });
    surec.on('exit', () => red(new Error('Chrome açılmadı')));
  });
  const ws = new WebSocket(adres);
  await new Promise(r => { ws.onopen = r; });
  let no = 0;
  const bekleyen = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (!m.id) return;
    const { coz, red } = bekleyen.get(m.id);
    bekleyen.delete(m.id);
    if (m.error) red(new Error(m.error.message)); else coz(m.result);
  };
  const gonder = (method, params = {}, sessionId) => new Promise((coz, red) => {
    const sure = setTimeout(() => red(new Error(`${method} 20 saniyede yanıtlanmadı`)), 20000);
    bekleyen.set(++no, { coz: r => { clearTimeout(sure); coz(r); }, red: h => { clearTimeout(sure); red(h); } });
    ws.send(JSON.stringify({ id: no, method, params, sessionId }));
  });

  /** Yeni sekme, kendi deposuyla (diller birbirine karışmasın). */
  async function sekme({ en = 402, boy = 874, oran = 3, ust = 62, alt = 34, depo = {}, dil = 'en-US' } = {}) {
    const { browserContextId } = await gonder('Target.createBrowserContext');
    const { targetId } = await gonder('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await gonder('Target.attachToTarget', { targetId, flatten: true });
    const g = (m, p) => gonder(m, p, sessionId);
    await g('Page.enable');
    await g('Emulation.setDeviceMetricsOverride', { width: en, height: boy, deviceScaleFactor: oran, mobile: en < 700 });
    await g('Emulation.setTouchEmulationEnabled', { enabled: en < 700 });
    await g('Emulation.setSafeAreaInsetsOverride', { insets: { top: ust, bottom: alt } });
    await g('Emulation.setLocaleOverride', { locale: dil });
    await g('Page.addScriptToEvaluateOnNewDocument', {
      source: `try { for (const [k, v] of Object.entries(${JSON.stringify(depo)})) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); } catch {}`,
    });
    const calistir = async kod => {
      const r = await g('Runtime.evaluate', { expression: kod, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    return {
      calistir,
      async git(url, ms = 900) {
        await g('Page.navigate', { url });
        for (let i = 0; i < 100 && await calistir('document.readyState').catch(() => '') !== 'complete'; i++) await bekle(100);
        await bekle(ms);
      },
      /** Seçiciye (ya da metnine) uyan ilk görünür öğeye dokunur. */
      dokun: (secici, metin = null, ms = 400) => calistir(`(() => {
        const o = [...document.querySelectorAll(${JSON.stringify(secici)})].filter(x => x.getClientRects().length > 0)
          .find(x => ${metin === null ? 'true' : `x.textContent.includes(${JSON.stringify(metin)})`});
        if (!o) return false; o.click(); return true; })()`).then(async v => { await bekle(ms); return v; }),
      async cek(dosya) {
        const { data } = await g('Page.captureScreenshot', { format: 'png' });
        writeFileSync(dosya, Buffer.from(data, 'base64'));
      },
      /** Sekmeyi öne getirir: arkadaki sekmede video ve çizim döngüsü duruyor. */
      one: () => g('Page.bringToFront'),
      kapat: () => gonder('Target.disposeBrowserContext', { browserContextId }),
    };
  }
  return { sekme, async kapat() { ws.close(); surec.kill(); await bekle(300); rmSync(klasor, { recursive: true, force: true }); } };
}

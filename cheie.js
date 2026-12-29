// Textele sunt criptate în texte.bin. Cheia vine din link, după #, și nu ajunge niciodată pe server.
(async () => {
  const LOC = "buchet-cheie", dinLink = (location.hash.match(/[\w-]{22}/) || [])[0]; let k = dinLink;
  try { k ||= localStorage.getItem(LOC); } catch {}
  const pune = src => new Promise((ok, nu) => document.body.append(Object.assign(document.createElement("script"), { src, onload: ok, onerror: nu })));
  try {
    const oct = Uint8Array.from(atob(k.replace(/-/g, "+").replace(/_/g, "/")), x => x.charCodeAt(0));
    const cheie = await crypto.subtle.importKey("raw", oct, "AES-GCM", false, ["decrypt"]);
    const d = new Uint8Array(await (await fetch("texte.bin")).arrayBuffer());
    window.CONTINUT = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, cheie, d.slice(12))));
  } catch {
    document.body.replaceChildren(Object.assign(document.createElement("p"), { className: "incomplet", textContent: "Linkul nu e întreg. Deschide-l din nou din mesaj." }));
    return addEventListener("hashchange", () => location.reload());
  }
  try { localStorage.setItem(LOC, k); } catch {}
  await pune("buchet.js"); await pune("app.js");
})();

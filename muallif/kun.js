// Avtomatik yasalgan (asboblar/muallif-sahifalari.js).
// 1) Statistika: sahifa ochilganini yozadi (js/statistika.js bilan bir xil: brauzerdagi tasodifiy id, ism/email/IP yo'q).
// 2) Bugungi «Kim aytgan?» iqtibosini muallif sahifasida yashiradi.
(function () {
  if (navigator.webdriver) return;
  var id; try { id = localStorage.getItem("sitataMehmon"); if (!/^[a-z0-9]{12,32}$/.test(id || "")) { id = ""; for (var i = 0; i < 12; i++) id += Math.floor(Math.random() * 36).toString(36); id += Date.now().toString(36); localStorage.setItem("sitataMehmon", id); } } catch (e) { return; }
  var til = document.documentElement.lang;
  var yoz = function (bolim, manba) {
    try { fetch("https://zqeodxxtyzjmtrrudqpd.supabase.co/rest/v1/rpc/tashrif_yoz", { method: "POST", keepalive: true,
      headers: { apikey: "sb_publishable_iSnpWxy0wNcHdyecR_1zqA_Bp2KnM2t", Authorization: "Bearer " + "sb_publishable_iSnpWxy0wNcHdyecR_1zqA_Bp2KnM2t", "Content-Type": "application/json" },
      body: JSON.stringify({ p_mehmon: id, p_bolim: bolim, p_til: til, p_manba: manba || null }) }).catch(function () {}); } catch (e) {}
  };
  var bugun = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10), oldin = null;
  try { oldin = sessionStorage.getItem("sitataKirishKuni"); sessionStorage.setItem("sitataKirishKuni", bugun); } catch (e) {}
  if (oldin !== bugun) {
    var h = ""; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www./, "") : ""; } catch (e) {}
    var m = !h || h === location.hostname ? null : /(^|.)google./.test(h) ? "google" : /(^|.)yandex./.test(h) || h === "ya.ru" ? "yandex"
      : /(^|.)(t.me|telegram.org|telegram.me)$/.test(h) ? "telegram" : h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
    yoz("_kirish", m);
  }
  yoz("muallif-sahifa");
})();
(function () {
  var T = [53,55,56,57,58,59,61,63,64,65,66,67,68,69,70,71,73,78,79,81,82,83,84,85,86,87,88,89,90,92,93,94,95,96,97,98,99,100,101,102,103,104,0,1,2,3,4,5,6,7,8,9,10,13,14,15,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,50,54,60,62,75,76,72,80,91,11,16,52,47,18,49,17,51,77,74,12,48], A = 20786, A3 = 20818, T3 = [105];
  var kun = Math.floor((Date.now() + 5 * 3600 * 1000) / 86400000);
  if (kun < A) return;
  var i;
  if (!A3 || kun < A3) i = T[(kun - A) % T.length];
  else { var p = (A3 - A) % T.length, R = T.slice(0, p).concat(T3, T.slice(p)); i = R[(kun - A3 + p) % R.length]; }
  var el = document.querySelector('.iq[data-i="' + i + '"]');
  if (!el) return;
  // O'yinni bugun o'ynab bo'lganlarga — yashirmaymiz (js/oyin.js: OYIN_KALITI)
  var til = document.documentElement.lang;
  try { var h = JSON.parse(localStorage.getItem(til === "uz" ? "kimAytganJoy" : "kimAytganJoy_" + til) || "null"); if (h && h.kun === kun && h.tugadi) return; } catch (e) {}
  var s = document.currentScript || document.querySelector('script[data-matn]');
  el.classList.add("yashirin");
  var p = document.createElement("p"); p.textContent = s.getAttribute("data-matn") + " ";
  var a = document.createElement("a"); a.href = "/#kim-aytgan"; a.textContent = "→"; p.appendChild(a);
  var eski = el.querySelector("p"); if (eski) eski.remove();
  el.appendChild(p);
})();

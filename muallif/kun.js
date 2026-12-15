// Avtomatik yasalgan (asboblar/muallif-sahifalari.js). Bugungi «Kim aytgan?» iqtibosini muallif sahifasida yashiradi.
(function () {
  var T = [53,55,56,57,58,59,61,63,64,65,66,67,68,69,70,71,73,78,79,81,82,83,84,85,86,87,88,89,90,92,93,94,95,96,97,98,99,100,101,102,103,104,0,1,2,3,4,5,6,7,8,9,10,13,14,15,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,50,54,60,62,75,76,72,80,91,11,16,52,47,18,49,17,51,77,74,12,48], A = 20786;
  var kun = Math.floor((Date.now() + 5 * 3600 * 1000) / 86400000);
  if (kun < A) return;
  var el = document.querySelector('.iq[data-i="' + T[(kun - A) % T.length] + '"]');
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

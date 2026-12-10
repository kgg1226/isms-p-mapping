/* 정적 사이트용 window.claude 대체: 스냅샷 JSON을 읽기 전용으로 제공함 (v1.0) */
(function () {
  var snap = fetch("data/snapshot.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("snapshot " + r.status); return r.json(); });
  function docsOf(name) {
    return snap.then(function (s) { var rows = (s.collections && s.collections[name]) || []; return { docs: rows.map(function (r) { return { id: r.id, data: function () { return r.data; } }; }) }; });
  }
  var db = {
    collection: function (name) {
      return { onSnapshot: function (ok, fail) { docsOf(name).then(ok, function (e) { if (fail) fail(e); }); return function () {}; } };
    },
    doc: function () { return { set: function () { return Promise.reject(Object.assign(new Error("read-only"), { code: "read_only" })); } }; }
  };
  var user = { can: function () { return Promise.resolve(false); } };
  var downloads = {
    save: function (o) {
      var url = URL.createObjectURL(o.data), a = document.createElement("a");
      a.href = url; a.download = o.filename || "download"; a.rel = "noopener"; a.style.display = "none"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      return Promise.resolve({ ok: true });
    }
  };
  var caps = { db: db, user: user, downloads: downloads };
  window.claude = { use: function (k) { return Promise.resolve(caps[k] || null); } };
})();

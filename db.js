// jukslare-stats · mesaj və səs statistikası (Node-un öz SQLite-ı)
// Jukslare tərəfindən hazırlanıb
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
const db = new DatabaseSync(path.join(__dirname, "data", "statistika.db"));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  CREATE TABLE IF NOT EXISTS mesaj (guild TEXT, uzv TEXT, gun TEXT, say INTEGER NOT NULL, PRIMARY KEY (guild, uzv, gun));
  CREATE TABLE IF NOT EXISTS ses (guild TEXT, uzv TEXT, gun TEXT, saniye INTEGER NOT NULL, PRIMARY KEY (guild, uzv, gun));
`);

// Gün Bakı vaxtı ilə (UTC+4) hesablanır
const gun = (ms = Date.now()) => new Date(ms + 4 * 3600e3).toISOString().slice(0, 10);
const gunlerEvvel = (n) => gun(Date.now() - n * 86400e3);

const yazMesaj = db.prepare("INSERT INTO mesaj VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET say = say + excluded.say");
const yazSes = db.prepare("INSERT INTO ses VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET saniye = saniye + excluded.saniye");

// Hər mesajda diskə yazmamaq üçün sayğaclar yaddaşda toplanır, 15 saniyədən bir yazılır
const gozleyen = new Map();
function mesajSay(guild, uzv) {
  const k = `${guild}|${uzv}|${gun()}`;
  gozleyen.set(k, (gozleyen.get(k) ?? 0) + 1);
}
function yaddasiYaz() {
  if (!gozleyen.size) return;
  db.exec("BEGIN");
  for (const [k, n] of gozleyen) yazMesaj.run(...k.split("|"), n);
  db.exec("COMMIT");
  gozleyen.clear();
}
setInterval(yaddasiYaz, 15_000).unref();

const sesElave = (guild, uzv, saniye) => saniye > 0 && yazSes.run(guild, uzv, gun(), Math.round(saniye));

const cedvel = (tip) => (tip === "ses" ? ["ses", "saniye"] : ["mesaj", "say"]);

function top(guild, tip, gunSay, limit = 10) {
  yaddasiYaz();
  const [t, s] = cedvel(tip);
  const den = gunSay ? gunlerEvvel(gunSay - 1) : "0000";
  return db.prepare(`SELECT uzv, SUM(${s}) AS cem FROM ${t} WHERE guild = ? AND gun >= ? GROUP BY uzv ORDER BY cem DESC LIMIT ?`).all(guild, den, limit);
}

function profil(guild, uzv) {
  yaddasiYaz();
  const m = (den) => db.prepare("SELECT COALESCE(SUM(say), 0) AS n FROM mesaj WHERE guild = ? AND uzv = ? AND gun >= ?").get(guild, uzv, den).n;
  const sesCem = db.prepare("SELECT COALESCE(SUM(saniye), 0) AS n FROM ses WHERE guild = ? AND uzv = ?").get(guild, uzv).n;
  const cem = m("0000");
  const sira = db.prepare("SELECT COUNT(*) + 1 AS n FROM (SELECT SUM(say) AS c FROM mesaj WHERE guild = ? GROUP BY uzv) WHERE c > ?").get(guild, cem).n;
  return { cem, bugun: m(gun()), hefte: m(gunlerEvvel(6)), ses: sesCem, sira, gunluk: gunluk(guild, 7, uzv) };
}

/** Son n günün mesaj sayları (köhnədən yeniyə). */
function gunluk(guild, n, uzv = null) {
  yaddasiYaz();
  const r = db.prepare(`SELECT gun, SUM(say) AS c FROM mesaj WHERE guild = ? AND gun >= ? ${uzv ? "AND uzv = ?" : ""} GROUP BY gun`).all(guild, gunlerEvvel(n - 1), ...(uzv ? [uzv] : []));
  const x = new Map(r.map((a) => [a.gun, a.c]));
  return Array.from({ length: n }, (_, k) => ({ gun: gunlerEvvel(n - 1 - k), say: x.get(gunlerEvvel(n - 1 - k)) ?? 0 }));
}

function server(guild) {
  yaddasiYaz();
  const c = (sql, ...a) => db.prepare(sql).get(guild, ...a).n;
  return {
    bugun: c("SELECT COALESCE(SUM(say), 0) AS n FROM mesaj WHERE guild = ? AND gun = ?", gun()),
    hefte: c("SELECT COALESCE(SUM(say), 0) AS n FROM mesaj WHERE guild = ? AND gun >= ?", gunlerEvvel(6)),
    cem: c("SELECT COALESCE(SUM(say), 0) AS n FROM mesaj WHERE guild = ? AND gun >= ?", "0000"),
    sesBugun: c("SELECT COALESCE(SUM(saniye), 0) AS n FROM ses WHERE guild = ? AND gun = ?", gun())
  };
}

module.exports = { mesajSay, sesElave, top, profil, gunluk, server, yaddasiYaz, gun };

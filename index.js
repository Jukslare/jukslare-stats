// ╔══════════════════════════════════════════════╗
// ║  jukslare-stats                               ║
// ║  Discord server statistikası botu             ║
// ║  Jukslare tərəfindən hazırlanıb               ║
// ║  https://github.com/Jukslare                  ║
// ╚══════════════════════════════════════════════╝
try { process.loadEnvFile(); } catch { /* .env yoxdursa, mühit dəyişənləri işlədilir */ }

const { Client, GatewayIntentBits: I, Events, ActivityType, SlashCommandBuilder, InteractionContextType, MessageFlags, time, TimestampStyles } = require("discord.js");
const db = require("./db");
const { baslangicYaz, kart, RENG, duymeler, IMZA, GITHUB, VERSIYA } = require("./imza");

if (!process.env.DISCORD_TOKEN) {
  console.error("❌ DISCORD_TOKEN tapılmadı. .env.example faylını .env adı ilə köçür və tokeni yaz.");
  process.exit(1);
}

// Privileged intent lazım deyil: mesajın mətnini oxumuruq, ancaq sayırıq
const client = new Client({ intents: [I.Guilds, I.GuildMessages, I.GuildVoiceStates] });

// ---------- Köməkçilər ----------
const reqem = (n) => Number(n).toLocaleString("az-AZ");
const saat = (s) => (s < 3600 ? `${Math.round(s / 60)} dəq` : `${(s / 3600).toFixed(1)} saat`);
const zolaq = (n, max, uzun = 12) => "█".repeat(Math.round((n / (max || 1)) * uzun)).padEnd(uzun, "░");
const qrafik = (siralar) => { const b = "▁▂▃▄▅▆▇█", m = Math.max(...siralar.map((x) => x.say), 1); return siralar.map((x) => b[Math.min(7, Math.round((x.say / m) * 7))]).join(""); };
const MEDAL = ["🥇", "🥈", "🥉"];
const DOVR = { bugun: [1, "bu gün"], hefte: [7, "bu həftə"], ay: [30, "bu ay"], hamisi: [0, "bütün vaxt"] };

// ---------- Səs vaxtı ----------
const sesde = new Map(); // "guild:uzv" -> girdiyi vaxt
const sesBagla = (guild, uzv) => {
  const k = `${guild}:${uzv}`, t = sesde.get(k);
  if (t) db.sesElave(guild, uzv, (Date.now() - t) / 1000);
  sesde.delete(k);
};
// Hər dəqiqə yarımçıq səs vaxtını yazırıq ki, bot yenidən başlasa itməsin
setInterval(() => { for (const k of [...sesde.keys()]) { const [g, u] = k.split(":"); sesBagla(g, u); sesde.set(k, Date.now()); } }, 60_000).unref();

// ---------- Əmrlər ----------
const emr = (ad, t) => new SlashCommandBuilder().setName(ad).setDescription(t).setContexts(InteractionContextType.Guild);
const EMRLER = {
  server: {
    data: emr("server", "Serverin statistikası"),
    async icra(i) {
      await i.deferReply();
      const g = await i.guild.fetch();
      const s = db.server(g.id), gunler = db.gunluk(g.id, 14), aktiv = db.top(g.id, "mesaj", 1, 1)[0];
      const kanal = (t) => g.channels.cache.filter((c) => c.type === t).size;
      const e = kart(RENG.esas)
        .setAuthor({ name: `📊 ${g.name}`, iconURL: g.iconURL() ?? undefined })
        .setThumbnail(g.iconURL({ size: 256 }))
        .addFields(
          { name: "👥 Üzvlər", value: reqem(g.approximateMemberCount ?? g.memberCount), inline: true },
          { name: "💬 Kanallar", value: `${kanal(0)} mətn · ${kanal(2)} səs`, inline: true },
          { name: "🎭 Rollar", value: reqem(g.roles.cache.size - 1), inline: true },
          { name: "🚀 Boost", value: `${g.premiumSubscriptionCount ?? 0} (səviyyə ${g.premiumTier})`, inline: true },
          { name: "📅 Yaranıb", value: time(g.createdAt, TimestampStyles.RelativeTime), inline: true },
          { name: "👑 Sahibi", value: `<@${g.ownerId}>`, inline: true },
          { name: "✉️ Mesajlar", value: `Bu gün: **${reqem(s.bugun)}**\nBu həftə: **${reqem(s.hefte)}**\nCəmi: **${reqem(s.cem)}**`, inline: true },
          { name: "🔊 Səs (bu gün)", value: saat(s.sesBugun), inline: true },
          { name: "🔥 Bu günün ən aktivi", value: aktiv ? `<@${aktiv.uzv}> · ${reqem(aktiv.cem)} mesaj` : "Hələ yoxdur", inline: true },
          { name: "📈 Son 14 gün", value: `\`${qrafik(gunler)}\`` }
        );
      return i.editReply({ embeds: [e] });
    }
  },
  profil: {
    data: emr("profil", "Üzvün statistikası").addUserOption((o) => o.setName("uzv").setDescription("Kim? (boş qalsa, sən)")),
    async icra(i) {
      const user = i.options.getUser("uzv") ?? i.user, uzv = i.options.getMember("uzv") ?? (user.id === i.user.id ? i.member : null);
      const p = db.profil(i.guild.id, user.id);
      const e = kart(RENG.melumat)
        .setAuthor({ name: `${user.displayName} · statistika`, iconURL: user.displayAvatarURL() })
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .addFields(
          { name: "🏆 Sıra", value: p.cem ? `#${p.sira}` : "—", inline: true },
          { name: "✉️ Mesaj", value: `Bu gün: **${reqem(p.bugun)}**\nHəftə: **${reqem(p.hefte)}**\nCəmi: **${reqem(p.cem)}**`, inline: true },
          { name: "🔊 Səsdə", value: saat(p.ses), inline: true },
          { name: "📥 Serverə girib", value: uzv?.joinedAt ? time(uzv.joinedAt, TimestampStyles.RelativeTime) : "—", inline: true },
          { name: "🎂 Hesab yaranıb", value: time(user.createdAt, TimestampStyles.RelativeTime), inline: true },
          { name: "📈 Son 7 gün", value: `\`${qrafik(p.gunluk)}\``, inline: true }
        );
      return i.reply({ embeds: [e] });
    }
  },
  top: {
    data: emr("top", "Ən aktiv üzvlər")
      .addStringOption((o) => o.setName("tip").setDescription("Nəyə görə?").addChoices({ name: "Mesaj", value: "mesaj" }, { name: "Səs", value: "ses" }))
      .addStringOption((o) => o.setName("dovr").setDescription("Hansı vaxt?").addChoices(...Object.entries(DOVR).map(([v, [, n]]) => ({ name: n, value: v })))),
    async icra(i) {
      const tip = i.options.getString("tip") ?? "mesaj", [gunSay, dovrAd] = DOVR[i.options.getString("dovr") ?? "hefte"];
      const r = db.top(i.guild.id, tip, gunSay);
      const max = r[0]?.cem ?? 1;
      const setir = r.map((x, k) => `${MEDAL[k] ?? `\`${String(k + 1).padStart(2)}.\``} <@${x.uzv}>\n\`${zolaq(x.cem, max)}\` **${tip === "ses" ? saat(x.cem) : reqem(x.cem)}**`);
      const e = kart(RENG.esas).setTitle(`${tip === "ses" ? "🔊 Səs" : "✉️ Mesaj"} reytinqi · ${dovrAd}`).setDescription(setir.join("\n") || "Hələ statistika yoxdur. Bir az söhbət edin! 💬");
      return i.reply({ embeds: [e], allowedMentions: { parse: [] } });
    }
  },
  komek: {
    data: emr("komek", "Bütün əmrlər"),
    icra: (i) => i.reply({
      embeds: [kart(RENG.esas).setAuthor({ name: "jukslare-stats · Kömək", iconURL: i.client.user.displayAvatarURL() }).setDescription("Mesajları və səs vaxtını sayıram. Mətni oxumuram, ancaq sayıram.").addFields(
        { name: "📊 `/server`", value: "Serverin ümumi statistikası" },
        { name: "👤 `/profil`", value: "Üzvün mesaj, səs və sıra məlumatı" },
        { name: "🏆 `/top`", value: "Mesaj və səs reytinqi: bu gün, həftə, ay, bütün vaxt" },
        { name: "✦ `/haqqinda`", value: "Bot və müəllif haqqında" }
      )],
      components: [duymeler()],
      flags: MessageFlags.Ephemeral
    })
  },
  haqqinda: {
    data: emr("haqqinda", "Bot və müəllif haqqında"),
    icra: (i) => i.reply({
      embeds: [kart(RENG.esas).setTitle("✦ jukslare-stats").setThumbnail(i.client.user.displayAvatarURL()).setDescription(`**${IMZA}.**\nAçıq mənbəli server statistikası botu.`).addFields(
        { name: "👤 Müəllif", value: `[Jukslare](${GITHUB})`, inline: true },
        { name: "📦 Versiya", value: `v${VERSIYA}`, inline: true },
        { name: "🌐 Serverlər", value: `${i.client.guilds.cache.size}`, inline: true },
        { name: "📡 Ping", value: `${Math.round(i.client.ws.ping)} ms`, inline: true },
        { name: "📜 Lisenziya", value: "MIT", inline: true }
      )],
      components: [duymeler()]
    })
  }
};

// ---------- Hadisələr ----------
client.once(Events.ClientReady, async (c) => {
  baslangicYaz(c);
  c.user.setActivity("/top • by Jukslare", { type: ActivityType.Watching });
  for (const g of c.guilds.cache.values()) for (const v of g.voiceStates.cache.values()) if (v.channelId && !v.member?.user.bot) sesde.set(`${g.id}:${v.id}`, Date.now());
  await c.application.commands.set(Object.values(EMRLER).map((e) => e.data.toJSON())).then(() => console.log(`  ✔ ${Object.keys(EMRLER).length} əmr qeydiyyatdan keçdi`)).catch((e) => console.error("  ✖ Əmrlər:", e.message));
});

client.on(Events.MessageCreate, (m) => { if (m.inGuild() && !m.author.bot) db.mesajSay(m.guildId, m.author.id); });

client.on(Events.VoiceStateUpdate, (kohne, yeni) => {
  if (yeni.member?.user.bot) return;
  const k = `${yeni.guild.id}:${yeni.id}`;
  if (!kohne.channelId && yeni.channelId) sesde.set(k, Date.now());
  else if (kohne.channelId && !yeni.channelId) sesBagla(yeni.guild.id, yeni.id);
});

client.on(Events.InteractionCreate, async (i) => {
  if (!i.isChatInputCommand()) return;
  try { await EMRLER[i.commandName]?.icra(i); } catch (e) {
    console.error(`[XƏTA] /${i.commandName}:`, e);
    const c = { embeds: [kart(RENG.xeta).setDescription("❌ Nəsə alınmadı, bir də yoxla.")], flags: MessageFlags.Ephemeral };
    await (i.deferred || i.replied ? i.followUp(c) : i.reply(c)).catch(() => null);
  }
});

const bagla = () => { for (const k of [...sesde.keys()]) sesBagla(...k.split(":")); db.yaddasiYaz(); process.exit(0); };
process.on("SIGINT", bagla).on("SIGTERM", bagla);
process.on("unhandledRejection", (e) => console.error("[XƏTA]", e));
client.login(process.env.DISCORD_TOKEN);

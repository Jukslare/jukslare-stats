// ╔══════════════════════════════════════════════╗
// ║  jukslare-stats · Jukslare tərəfindən         ║
// ║  https://github.com/Jukslare                  ║
// ╚══════════════════════════════════════════════╝
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const BOT = "jukslare-stats";
const MUELLIF = "Jukslare";
const IMZA = `${MUELLIF} tərəfindən hazırlanıb`;
const GITHUB = "https://github.com/Jukslare";
const REPO = `${GITHUB}/${BOT}`;
const VERSIYA = require("./package.json").version;

const RENG = { esas: 0x7f5af0, ugur: 0x2ecc71, xeta: 0xe74c3c, diqqet: 0xf1c40f, melumat: 0x2cb1ff, ban: 0xc0392b };

/** Bütün kartlar buradan çıxır, ona görə imza hər mesajın altında olur. */
const kart = (reng = RENG.esas) =>
  new EmbedBuilder().setColor(reng).setFooter({ text: `${IMZA} • ${BOT} v${VERSIYA}` }).setTimestamp();

const duymeler = () =>
  new ActionRowBuilder().addComponents(
    new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("GitHub: Jukslare").setURL(GITHUB),
    new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Mənbə kodu").setURL(REPO)
  );

function baslangicYaz(client) {
  const b = "\x1b[38;5;99m", m = "\x1b[38;5;45m", y = "\x1b[38;5;48m", s = "\x1b[0m", z = "\x1b[2m";
  console.log(`${b}
     ██╗██╗   ██╗██╗  ██╗███████╗██╗      █████╗ ██████╗ ███████╗
     ██║██║   ██║██║ ██╔╝██╔════╝██║     ██╔══██╗██╔══██╗██╔════╝
     ██║██║   ██║█████╔╝ ███████╗██║     ███████║██████╔╝█████╗
${m}██   ██║██║   ██║██╔═██╗ ╚════██║██║     ██╔══██║██╔══██╗██╔══╝
╚█████╔╝╚██████╔╝██║  ██╗███████║███████╗██║  ██║██║  ██║███████╗
 ╚════╝  ╚═════╝ ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝${s}
  ${y}●${s} ${BOT} v${VERSIYA} işə düşdü: ${client.user.tag}
  ${y}●${s} Serverlər: ${client.guilds.cache.size}
  ${z}${IMZA} · ${GITHUB}${s}
`);
}

module.exports = { BOT, MUELLIF, IMZA, GITHUB, REPO, VERSIYA, RENG, kart, duymeler, baslangicYaz };

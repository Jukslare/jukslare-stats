<p align="center">
  <img src="banner.svg" width="100%" alt="jukslare-stats: Discord server statistikası botu">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="discord.js v14">
  <img src="https://img.shields.io/badge/Node.js-22.13+-3fb950?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22.13+">
  <img src="https://img.shields.io/badge/lisenziya-MIT-7f5af0?style=for-the-badge" alt="MIT lisenziyası">
  <img src="https://img.shields.io/badge/by-Jukslare-ff7ad9?style=for-the-badge&logo=github&logoColor=white" alt="by Jukslare">
</p>

<h3 align="center">Discord server statistikası botu</h3>
<p align="center">Kim nə qədər yazır, kim səsdə nə qədər oturur? Reytinqlər, profil kartları və serverin aktivlik qrafiki.</p>

## ✨ Xüsusiyyətlər

- ✉️ **Mesaj sayğacı:** gündəlik, həftəlik, aylıq və bütün vaxt
- 🔊 **Səs vaxtı:** kim səs kanallarında nə qədər qalıb
- 🏆 **Reytinq:** mesaj və səs üzrə ilk 10, medallar və zolaqlarla
- 📈 **Qrafik:** serverin son 14 günlük aktivliyi bir baxışda
- 👤 **Profil kartı:** sıra, mesajlar, səs vaxtı, serverə giriş tarixi
- 🔒 **Məxfilik:** mesajların mətni oxunmur və saxlanmır, ancaq sayılır
- ⚡ **Yüngül:** privileged intent lazım deyil, baza Node-un öz SQLite-ıdır

## 📋 Əmrlər

| Əmr | Nə edir |
|---|---|
| `/server` | Serverin ümumi statistikası və 14 günlük qrafik |
| `/profil` | Üzvün statistikası |
| `/top` | Mesaj və ya səs reytinqi (bu gün, həftə, ay, bütün vaxt) |
| `/komek` | Bütün əmrlər |
| `/haqqinda` | Bot və müəllif haqqında |

## 🚀 Qurulum

**Lazımdır:** [Node.js](https://nodejs.org) 22.13 və ya daha yeni.

1. [Discord Developer Portal](https://discord.com/developers/applications)-da yeni tətbiq yarat, **Bot** bölməsindən tokeni götür.
2. **Bot → Privileged Gateway Intents:** Heç bir privileged intent lazım deyil.
3. Botu serverə dəvət et. Lazım olan icazələr: View Channels, Send Messages, Embed Links.
4. Kodu yüklə və qur:

```bash
git clone https://github.com/Jukslare/jukslare-stats.git
cd jukslare-stats
npm install
```

5. `.env.example` faylını `.env` adı ilə köçür və tokeni yaz:

```env
DISCORD_TOKEN=bura_botun_tokenini_yaz
```

6. İşə sal:

```bash
npm start
```

Əmrlər bot açılanda avtomatik qeydiyyatdan keçir. Discord-da görünməsi bir neçə dəqiqə çəkə bilər.

> [!NOTE]
> Statistika bot serverə girdiyi andan toplanmağa başlayır. Gün Bakı vaxtı (UTC+4) ilə hesablanır.

> [!WARNING]
> `.env` faylını heç vaxt GitHub-a yükləmə. Token kiminsə əlinə keçsə, Developer Portal-da dərhal **Reset Token** et.

## 📜 Lisenziya

Bu layihə [MIT lisenziyası](LICENSE) ilə paylaşılır: istifadə et, dəyiş, paylaş. Sadəcə müəllif qeydini saxla.
İstifadə olunan kitabxanaların və şriftlərin lisenziyaları: [LISENZIYALAR.md](LISENZIYALAR.md)

---

<p align="center">
  <b>✦ Jukslare tərəfindən hazırlanıb ✦</b><br>
  <a href="https://github.com/Jukslare">github.com/Jukslare</a> · Bəyəndinsə, ⭐ qoymağı unutma!
</p>

# Seviye sunucusu (bulut yedek + arkadaş ligi)

Bağımlılık yok, yalnızca Node 18+.

## VDS'te (önerilen)
```
git clone https://github.com/Duman-exe/seviye-sistemi && cd seviye-sistemi
PORT=8787 IZINLI_KAYNAK=https://duman-exe.github.io node sunucu/sunucu.js
```
Kalıcı çalışması için pm2 ya da systemd; önüne HTTPS (Caddy/Nginx) koy. Veri `sunucu/veri.json` dosyasında durur.

## Render'da
New → Web Service → bu depo → Start command: `node sunucu/sunucu.js`.
Ortam değişkenleri: `IZINLI_KAYNAK=https://duman-exe.github.io`, kalıcı veri için `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN`.

## Uygulamaya bağlamak
Adresi `bulut.js` içindeki `VARSAYILAN` sabitine yaz (ya da uygulamada Ayarlar → Bulut ve lig → Sunucu adresi).

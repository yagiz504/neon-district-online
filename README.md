# NEON DISTRICT ONLINE

Neon gece atmosferli, tarayıcı tabanlı 3D şehir sürüş oyunu.

## Yerelde çalıştırma
Bu klasörde CMD aç:
```bash
npm install
npm start
```
Tarayıcıdan http://localhost:8080 adresini aç.

## Kontroller
- W: gaz
- S: geri vites
- A: sağa dön
- D: sola dön
- Space: fren
- Sağ fare tuşunu basılı tutup fareyi hareket ettir: kamerayı fare yönünde çevir

## İnternette yayınlama
Oyun dosyaları internete yüklenmeye hazırdır, ancak henüz herkese açık bir adreste yayınlanmış değildir.

1. ZIP'i çıkar.
2. Proje klasörünü GitHub'a yeni bir repository olarak yükle.
3. Render hesabında **New +** > **Blueprint** seçip GitHub deposunu bağla.
4. Render `render.yaml` dosyasını okuyarak Node.js web servisini oluşturur.
5. Dağıtım tamamlanınca Render'ın verdiği HTTPS adresini aç. Oyun WebSocket bağlantısını otomatik olarak WSS üzerinden kurar.

Render/hosting hesabına giriş ve yayınlama işlemi hesap sahibinin onayını gerektirir. `localhost` yalnızca kendi bilgisayarında çalışır.

## Mevcut çok oyunculu özellik
Sunucu oyuncuların konumlarını WebSocket ile paylaşır. Hesap sistemi, kalıcı kayıt, anti-cheat ve moderasyon henüz ekli değildir.

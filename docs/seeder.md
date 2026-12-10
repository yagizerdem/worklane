# Seeder

Seeder'lar geliştirme veritabanını örnek kullanıcı ve organizasyon verisiyle doldurur. Tüm seeder'lar `src/seeders/` altındadır ve `src/seeders/index.ts` üzerinden sırayla çalıştırılır.

## Çalıştırma

```bash
npm run seed
```

Script şu komutu çalıştırır:

```bash
tsx --conditions=react-server --env-file=.env.local src/seeders/index.ts
```

| Parametre                   | Açıklama                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `tsx`                       | TypeScript dosyasını derlemeden çalıştırır ve `tsconfig.json` içindeki path alias'larını (`@lib/*`, `@models/*`, `@seeders/*`) çözümler. |
| `--conditions=react-server` | Modellerdeki `import "server-only"` satırının Next.js dışında hata vermeden boş bir modüle çözülmesini sağlar.                           |
| `--env-file=.env.local`     | `MONGODB_URI` ve `APP_ENV` gibi ortam değişkenlerini `.env.local` dosyasından yükler.                                                    |

### Gereksinimler

- `.env.local` içinde geçerli bir `MONGODB_URI` tanımlı olmalı.
- MongoDB çalışıyor olmalı. Lokal geliştirme için:

  ```bash
  docker compose up -d
  ```

### Beklenen çıktı

```text
Seeded 6 users (password: password123)
Seeded 4 organizations
```

## Uyarılar

> [!WARNING]
> Seeder'lar çalışmadan önce ilgili koleksiyonları **tamamen siler** (`deleteMany({})`). `npm run seed` komutu `users` ve `organizations` koleksiyonlarındaki tüm mevcut veriyi kaldırır.

- `APP_ENV=production` ise seeder çalışmayı reddeder ve `Seeders must not run in production` hatası verir.
- Seed her çalıştırıldığında kayıtlar yeniden oluşturulur, bu yüzden `_id` değerleri değişir. Eski oturum çerezleri (`auth_token`) artık var olmayan bir kullanıcıyı gösterir. Seed'den sonra tekrar giriş yapın.

## Çalışma sırası

`src/seeders/index.ts` seeder'ları aşağıdaki sırayla çalıştırır:

1. Veritabanına bağlanır (`connectDB`).
2. `seedUsers()` kullanıcıları oluşturur ve oluşturulan dokümanları döner.
3. `seedOrganizations(users)` organizasyonları oluşturur. Admin ve üyeleri bir önceki adımda oluşturulan kullanıcılara `displayName` üzerinden bağlar.
4. Bağlantıyı kapatır (`mongoose.disconnect`). Hata olursa hatayı loglar ve süreç `1` çıkış koduyla biter.

## Kullanıcılar

Kaynak: `src/seeders/user-seeder.ts`

Tüm kullanıcıların şifresi **`password123`**. Şifre, uygulamanın kendi `hashPassword` fonksiyonuyla (scrypt) hash'lenir, yani bu kullanıcılarla normal giriş ekranından giriş yapılabilir.

| Display name | Ad       | Soyad    | Şifre         |
| ------------ | -------- | -------- | ------------- |
| `ada`        | Ada      | Lovelace | `password123` |
| `alan`       | Alan     | Turing   | `password123` |
| `grace`      | Grace    | Hopper   | `password123` |
| `linus`      | Linus    | Torvalds | `password123` |
| `margaret`   | Margaret | Hamilton | `password123` |
| `dennis`     | Dennis   | Ritchie  | `password123` |

Kullanıcılar profil fotoğrafı olmadan oluşturulur.

## Organizasyonlar

Kaynak: `src/seeders/organization-seeder.ts`

| Ad                 | Açıklama                                       | Admin      | Üyeler                   | Toplam üye |
| ------------------ | ---------------------------------------------- | ---------- | ------------------------ | ---------- |
| Analytical Engines | Building the machines that compute everything. | `ada`      | `ada`, `alan`, `grace`   | 3          |
| Compiler Guild     | Turning human words into machine instructions. | `grace`    | `grace`, `dennis`, `ada`, `linus` | 4 |
| Kernel Crew        | Low-level systems and operating system work.   | `linus`    | `linus`, `dennis`        | 2          |
| Apollo Software    | Flight software for missions that cannot fail. | `margaret` | `margaret`               | 1          |

Admin, `members` listesine de kayıtlıdır. Toplam üye sayısı, uygulamadaki `memberCount` hesabıyla aynıdır: admin ve `members` listesindeki benzersiz kullanıcıların sayısı.

Organizasyonlar profil fotoğrafı olmadan oluşturulur.

## Kullanıcı bazında üyelikler

Farklı senaryoları test ederken hangi kullanıcıyla giriş yapacağınızı seçmek için:

| Kullanıcı  | Admin olduğu       | Üye olduğu                  | Senaryo                                |
| ---------- | ------------------ | --------------------------- | -------------------------------------- |
| `ada`      | Analytical Engines | Compiler Guild              | Hem admin hem üye                      |
| `alan`     | —                  | Analytical Engines          | Sadece üye, tek organizasyon           |
| `grace`    | Compiler Guild     | Analytical Engines          | Hem admin hem üye                      |
| `linus`    | Kernel Crew        | Compiler Guild              | Hem admin hem üye                      |
| `margaret` | Apollo Software    | —                           | Sadece admin, tek kişilik organizasyon |
| `dennis`   | —                  | Compiler Guild, Kernel Crew | Sadece üye, birden fazla organizasyon  |

## Yeni seeder ekleme

1. `src/seeders/` altında kebab-case isimli bir dosya oluşturun (örn. `project-seeder.ts`).
2. İlgili koleksiyonu temizleyip veriyi oluşturan ve oluşturulan dokümanları dönen bir `seedX` fonksiyonu export edin.
3. Fonksiyonu `src/seeders/index.ts` içinde doğru sırada çağırın. Başka bir modele referans veren seeder'lar, referans verdikleri seeder'dan sonra çalışmalıdır.
4. Import'larda path alias'larını kullanın (`@models/...`, `@seeders/...`).
5. Yeni seeder'ı bu dokümana ekleyin.

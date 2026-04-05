# KovanBoard - Görev Yönetim Paneli

Modern bir Kanban board ve görev yönetim uygulaması.

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| **API** | .NET 8 Web API, Entity Framework Core, SQLite |
| **UI** | React 19, TypeScript, Vite |
| **İkonlar** | Lucide React |

## Proje Yapısı

```
KovanBoard/
├── KovanBoard.Api/        # .NET 8 Web API
│   ├── Controllers/       # API endpoint'leri
│   ├── Models/            # Entity modelleri
│   ├── DTOs/              # Data Transfer Object'leri
│   └── Data/              # EF Core DbContext
├── kovanboard-ui/         # React + Vite UI
│   └── src/
│       ├── api/           # API client
│       ├── components/    # React bileşenleri
│       └── types/         # TypeScript tipleri
└── KovanBoard.sln         # Solution dosyası
```

## Çalıştırma

### API (Terminal 1)

```bash
cd KovanBoard.Api
dotnet run
```

API çalışacak: `http://localhost:5164`  
Swagger UI: `http://localhost:5164/swagger`

### UI (Terminal 2)

```bash
cd kovanboard-ui
npm install
npm run dev
```

UI çalışacak: `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/dashboard` | Dashboard istatistikleri |
| GET | `/api/tasks` | Tüm görevler (filtreleme desteği) |
| GET | `/api/tasks/{id}` | Tekil görev |
| POST | `/api/tasks` | Yeni görev oluştur |
| PUT | `/api/tasks/{id}` | Görev güncelle |
| PATCH | `/api/tasks/{id}/status` | Durum değiştir |
| DELETE | `/api/tasks/{id}` | Görev sil |
| GET | `/api/categories` | Kategoriler |
| POST | `/api/categories` | Yeni kategori |

## Özellikler

- **Dashboard**: İstatistikler, kategori özeti, son görevler
- **Kanban Board**: 4 kolonlu (Todo, InProgress, Review, Done) görev tahtası
- **Görev Listesi**: Tablo görünümünde tüm görevler
- **Filtreleme**: Durum, öncelik ve metin arama ile filtreleme
- **CRUD**: Görev oluşturma, güncelleme, silme
- **Kategoriler**: Backend, Frontend, DevOps, Bug Fix, Feature
- **Seed Data**: Örnek görevlerle hazır başlangıç

# 🚗 Platformă Listare Mașini - Car Listing Platform

Platformă backend REST API construită cu NestJS pentru listarea mașinilor la vânzare.

## 📋 Caracteristici

✅ **API REST complet funcțional** cu NestJS  
✅ **Validare robustă** a datelor de intrare  
✅ **Rate limiting** pentru protecție împotriva abuzului  
✅ **CORS** configurabil pentru securitate  
✅ **Request tracking** cu UUID pentru fiecare cerere  
✅ **Timeout protection** pentru operații externe  
✅ **Error handling** comprehensiv  
✅ **Logging** detaliat cu request ID  
✅ **Health check** endpoint  
✅ **Arhitectură modulară** și scalabilă  

## 🚀 Instalare și Pornire

### Cerințe
- Node.js 18+ 
- npm sau yarn

### Pași de instalare

1. **Instalează dependențele:**
```bash
cd car-listing-platform
npm install
```

2. **Configurează variabilele de mediu:**
```bash
# Copiază fișierul .env.example
cp .env.example .env

# Editează .env cu setările tale
```

3. **Pornește aplicația:**

**Mod development:**
```bash
npm run start:dev
```

**Mod production:**
```bash
npm run build
npm run start:prod
```

Aplicația va rula pe `http://localhost:3000`

## 📡 Endpoints API

### 1. Health Check
```http
GET /health
```

**Răspuns (200 OK):**
```json
{
  "success": true,
  "status": "healthy",
  "checks": {
    "storage": {
      "status": "up",
      "responseTime": 15
    }
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### 2. Creare Mașină
```http
POST /api/cars
Content-Type: application/json

{
  "description": "Mașină în stare excelentă, recent revizionată",
  "characteristics": {
    "brand": "Toyota",
    "model": "Camry",
    "year": 2020,
    "mileage": 50000,
    "color": "Albastru",
    "fuelType": "petrol",
    "transmission": "automatic"
  },
  "price": 25000
}
```

**Răspuns (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "description": "Mașină în stare excelentă, recent revizionată",
    "characteristics": {
      "brand": "Toyota",
      "model": "Camry",
      "year": 2020,
      "mileage": 50000,
      "color": "Albastru",
      "fuelType": "petrol",
      "transmission": "automatic"
    },
    "price": 25000,
    "createdAt": "2024-01-15T10:30:45.123Z",
    "updatedAt": "2024-01-15T10:30:45.123Z"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### 3. Listare Mașini
```http
GET /api/cars?page=1&limit=10
```

**Răspuns (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "description": "Mașină în stare excelentă",
      "characteristics": {
        "brand": "Toyota",
        "model": "Camry",
        "year": 2020,
        "mileage": 50000,
        "color": "Albastru",
        "fuelType": "petrol",
        "transmission": "automatic"
      },
      "price": 25000,
      "createdAt": "2024-01-15T10:30:45.123Z",
      "updatedAt": "2024-01-15T10:30:45.123Z"
    }
  ],
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

## 🎨 Interfață Web

Deschide `public/index.html` în browser pentru a accesa interfața web simplă.

**Sau servește-o cu un server HTTP:**
```bash
# Folosind Python
python -m http.server 8080 --directory public

# Sau folosind Node.js http-server
npx http-server public -p 8080
```

Apoi deschide: `http://localhost:8080`

## ⚙️ Configurare

### Variabile de Mediu (.env)

```env
# Port aplicație
PORT=3000

# Timeout pentru operații storage (ms)
STORAGE_TIMEOUT_MS=5000

# Rate limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# CORS - origini permise (separate prin virgulă)
ALLOWED_ORIGINS=http://localhost:8080,http://localhost:3000

# Environment
NODE_ENV=development

# Log level
LOG_LEVEL=info
```

## 🧪 Testare

```bash
# Rulează toate testele
npm test

# Rulează testele în watch mode
npm run test:watch

# Generează coverage report
npm run test:cov

# Rulează teste e2e
npm run test:e2e
```

## 📊 Validări

### Descriere
- ✅ Obligatorie
- ✅ Non-empty string
- ✅ Maximum 5000 caractere

### Caracteristici
- ✅ `brand` - obligatoriu, string non-empty
- ✅ `model` - obligatoriu, string non-empty
- ⚪ `year` - opțional, număr
- ⚪ `mileage` - opțional, număr
- ⚪ `color` - opțional, string
- ⚪ `fuelType` - opțional, string
- ⚪ `transmission` - opțional, string

### Preț
- ✅ Obligatoriu
- ✅ Număr pozitiv (> 0)

## 🔒 Securitate

- **CORS**: Configurabil prin `ALLOWED_ORIGINS`
- **Rate Limiting**: 100 cereri / minut (configurabil)
- **Input Sanitization**: Protecție împotriva XSS și SQL injection
- **Validation**: Validare strictă a tuturor datelor de intrare
- **Error Handling**: Mesaje de eroare clare fără expunerea de informații sensibile

## 📝 Coduri de Răspuns HTTP

- `200 OK` - Cerere reușită
- `201 Created` - Resursă creată cu succes
- `400 Bad Request` - Date de intrare invalide
- `403 Forbidden` - Origine nepermisă (CORS)
- `429 Too Many Requests` - Rate limit depășit
- `500 Internal Server Error` - Eroare server
- `502 Bad Gateway` - Eroare serviciu storage
- `503 Service Unavailable` - Serviciu indisponibil
- `504 Gateway Timeout` - Timeout operație storage

## 🏗️ Arhitectură

```
src/
├── car-listing/          # Modul principal pentru mașini
│   ├── dto/             # Data Transfer Objects
│   ├── entities/        # Entități
│   ├── car-listing.controller.ts
│   ├── car-listing.service.ts
│   ├── validation.service.ts
│   └── storage.service.ts
├── health/              # Modul health check
│   ├── health.controller.ts
│   └── health.service.ts
├── common/              # Componente comune
│   ├── filters/        # Exception filters
│   ├── guards/         # Guards (CORS, Rate Limit)
│   ├── interceptors/   # Interceptors (Request Tracking)
│   ├── interfaces/     # Interfețe
│   ├── logger/         # Logger service
│   └── utils/          # Utilități
├── config/              # Configurare
│   ├── configuration.ts
│   └── env.validation.ts
├── app.module.ts
└── main.ts
```

## 📚 Tehnologii Utilizate

- **NestJS** - Framework backend
- **TypeScript** - Limbaj de programare
- **class-validator** - Validare date
- **class-transformer** - Transformare date
- **@nestjs/throttler** - Rate limiting
- **uuid** - Generare identificatori unici
- **Jest** - Testing framework

## 🤝 Contribuții

Acest proiect a fost creat ca parte a unei sarcini academice.

## 📄 Licență

UNLICENSED - Proiect academic

# 🚀 Ghid Rapid de Pornire

## Pași Simpli pentru a Porni Aplicația

### 1. Instalează Dependențele
```bash
npm install
```

### 2. Pornește Serverul
```bash
npm run start:dev
```

Serverul va porni pe: **http://localhost:3000**

### 3. Testează API-ul

#### Opțiunea A: Folosind Interfața Web
1. Deschide fișierul `public/index.html` în browser
2. Sau rulează:
   ```bash
   npx http-server public -p 8080
   ```
3. Deschide: **http://localhost:8080**

#### Opțiunea B: Folosind cURL

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Adaugă o mașină:**
```bash
curl -X POST http://localhost:3000/api/cars \
  -H "Content-Type: application/json" \
  -d '{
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
    "price": 25000
  }'
```

**Listează mașinile:**
```bash
curl http://localhost:3000/api/cars
```

#### Opțiunea C: Folosind Postman sau Insomnia
1. Importă colecția de request-uri
2. Testează endpoint-urile

## 📋 Endpoints Disponibile

- `GET /health` - Verifică starea aplicației
- `POST /api/cars` - Adaugă o mașină nouă
- `GET /api/cars?page=1&limit=10` - Listează mașinile

## ⚙️ Configurare (Opțional)

Editează fișierul `.env` pentru a schimba:
- Portul aplicației
- Rate limiting
- CORS origins
- Timeout-uri

## 🧪 Rulează Testele

```bash
npm test
```

## 📚 Documentație Completă

Vezi `README-RO.md` pentru documentație detaliată.

## ❓ Probleme?

1. Verifică că Node.js este instalat: `node --version`
2. Verifică că portul 3000 este liber
3. Verifică că toate dependențele sunt instalate: `npm install`
4. Verifică logs-urile în consolă pentru erori

---

**Gata! Aplicația ta este funcțională! 🎉**

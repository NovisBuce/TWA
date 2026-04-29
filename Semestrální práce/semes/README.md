# KaloPlán - Plánovač jídelníčku

Komplexní webová aplikace pro sledování stravy, kalorií a makroživin postavená na technologiích React (Vite), Express a Firebase.

## Funkce
- Dashboard s denním přehledem kalorií a makroživin (Bílkoviny, Sacharidy, Tuky).
- Správa jídel (CRUD operace) s automatickou validací.
- Vizualizace pokroku pomocí grafů (Chart.js).
- Export dat do formátu CSV pro další zpracování.
- Bezpečné ověřování uživatelů přes Firebase Authentication.

## Lokální spuštění
1. Nainstalujte závislosti: `npm install`
2. Nastavte Firebase projekt (viz níže).
3. Spusťte vývojový server: `npm run dev`

---

## Návod na Deployment a Nastavení

### 1. Vytvoření Firebase projektu
1. Přejděte do [Firebase Console](https://console.firebase.google.com/).
2. Klikněte na **Add Project** a pojmenujte jej (např. "MujKaloPlan").
3. V sekci **Build** aktivujte:
   - **Authentication**: Povolte metodu Email/Password.
   - **Firestore Database**: Vytvořte databázi v testovacím režimu (nebo produkčním s odpovídajícími pravidly).
4. Klikněte na ikonu webového projektu (</>) pro zaregistrování aplikace a získejte konfigurační objekt.

### 2. Nastavení Environment Variables
Vytvořte soubor `.env` v kořenovém adresáři (nebo nastavte ve Vercelu):
```env
GEMINI_API_KEY=vaše_klíč
# Ostatní proměnné jsou automaticky načítány z firebase-applet-config.json v tomto prostředí.
# Pro manuální nasazení vložte hodnoty z Firebase konzole do firebase-applet-config.json.
```

### 3. Deploy na Vercel
1. Přihlaste se na [Vercel](https://vercel.com/).
2. Importujte svůj GitHub repozitář.
3. Vercel automaticky detekuje framework a nastaví build příkazy.
4. **V důležité:** Ujistěte se, že v nastavení projektu ve Vercelu jsou přidány všechny potřebné environment variables.

### 4. Push na GitHub
1. Vytvořte nový repozitář na GitHubu.
2. Propojte lokální kód:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <url-vasheho-repo>
   git push -u origin main
   ```

---

## Bezpečnostní pravidla (Firestore)
Aplikace používá přísná pravidla, která umožňují uživatelům přistupovat pouze k jejich vlastním datům. Pravidla najdete v souboru `firestore.rules` a můžete je nahrát přes Firebase CLI:
`firebase deploy --only firestore:rules`

# Jak zapnout sdílený chat (Firebase)

Chat je už naprogramovaný. Dokud nebude vyplněná konfigurace, funguje jen lokálně v prohlížeči.
Po těchto krocích se zprávy budou zobrazovat všem návštěvníkům v reálném čase.

## 1. Vytvoř projekt
1. Otevři https://console.firebase.google.com/ a přihlás se Google účtem.
2. **Přidat projekt** → název např. `mellotech-chat` → Google Analytics můžeš vypnout → **Vytvoř projekt**.

## 2. Povol anonymní přihlášení
V levém menu **Build → Authentication → Sign-in method** → povol **Anonymous** (Anonymní) a ulož.
(Díky tomu může psát kdokoliv bez registrace, ale Firebase ví, že jde o oprávněného uživatele.)

## 3. Vytvoř databázi
**Build → Realtime Database → Vytvoř databázi** → vyber lokaci (např. `europe-west1`) → režim **test mode** → **Povolit**.

## 4. Nastav pravidla
V Realtime Database otevři záložku **Pravidla (Rules)**, celý obsah nahraď tímto a klikni **Publikovat**:

```json
{
  "rules": {
    "messages": {
      ".indexOn": ["ts"],
      ".read": true,
      "$id": {
        ".write": "auth != null && !data.exists() && newData.exists()",
        ".validate": "newData.hasChildren(['name', 'text', 'time', 'ts']) && newData.child('name').isString() && newData.child('name').val().length > 0 && newData.child('name').val().length <= 24 && newData.child('text').isString() && newData.child('text').val().length > 0 && newData.child('text').val().length <= 240 && newData.child('time').isString() && newData.child('ts').isNumber()"
      }
    }
  }
}
```

Pravidla dovolí komukoliv číst zprávy a anonymně přidávat nové, ale zakážou mazat nebo upravovat cizí zprávy.

## 5. Zkopíruj konfiguraci do webu
**Nastavení projektu (ozubené kolečko) → Vaše aplikace** → klikni na ikonu `</>` (Web) → zaregistruj aplikaci (název např. `mellotech`) → zkopíruj hodnoty z `firebaseConfig` do souboru `ass/js/firebase-config.js`:

```js
window.MELLOTECH_FIREBASE_CONFIG = {
    apiKey: "...",
    authDomain: "...",
    databaseURL: "...",
    projectId: "...",
    storageBucket: "...",
    messagingSenderId: "...",
    appId: "..."
};
```

Stačí vyplnit `apiKey`, `databaseURL`, `projectId`, `appId` (ostatní může nechat prázdné).

## 6. Publikuj
```bash
git add ass/js/firebase-config.js
git commit -m "enable shared chat"
git push
```
Za cca půl minutu se stránka na https://simonbalog.github.io/mellotech/ přebuilduje a v chatu bude vedle `online` sdílený provoz.

## Poznámka
Firebase Spark (zdarma) má limit ~100 současných připojení a 1 GB stažení dat měsíčně — pro komunitní stránku bohatě stačí.

# Carmakler — Store Metadata

## Apple App Store

| Pole | Hodnota |
|------|---------|
| **App Name** | Carmakler |
| **Subtitle** | Prodej aut s maklerem |
| **Category (primary)** | Business |
| **Category (secondary)** | Lifestyle |
| **Price** | Free |
| **Age Rating** | 4+ |
| **Privacy URL** | https://carmakler.cz/ochrana-osobnich-udaju |
| **Support URL** | https://carmakler.cz/kontakt |
| **Marketing URL** | https://carmakler.cz |
| **Copyright** | © 2026 CAR makler, s.r.o. |

### Promotional Text (170 chars max)
```
Prodejte auto rychle a bezpecne. Carmakler propojuje maklere, autobazary, investory a kupujici na jednom miste.
```

### Description (Czech)
```
Carmakler je komplexni platforma pro prodej a nakup vozidel.

PRO MAKLERE:
• Dashboard s prehledem vykonnosti a provizi
• Rychle nabirani vozidel v terenu (8-krokovy wizard)
• CRM kontaktu a sprava leadu
• Workflow a schvalovaci procesy
• Push notifikace o novych prilezitostech

PRO KUPUJICI:
• Vyhledavani vozidel s pokrocilymi filtry
• Oblibene inzeraty a watchdog upozorneni
• Primy kontakt na maklere nebo autobazar

PRO INVESTORY:
• Uzavrena marketplace platforma pro flipping aut
• Portfolio prehled a ROI tracking
• Vyjednavani podminek s overenymi dealery

PRO AUTOBAZARY A PARTNERY:
• Self-service sprava inzeratu
• Prehled leadu a poptavek
• Sprava objednavek autodilu

PRO DODAVATELE DILU:
• Pridavani dilu s fotkami a cenami
• Sprava objednavek a expedice
• Dashboard s trzbami

HLAVNI FUNKCE:
- Biometricke prihlaseni (Face ID / Touch ID)
- Push notifikace v realnem case
- 13 uzivatelskych roli s dedikovanym rozhranim
- Bezpecne ukladani dat a autentizace
- Ceska aplikace pro cesky trh

Carmakler — Vas makler pro prodej aut.
```

### Keywords (100 chars max, comma separated)
```
carmakler,prodej aut,makler,autobazar,autodily,inzerce,investice,flipping,bazar,vozidla,used cars
```

---

## Google Play Store

| Pole | Hodnota |
|------|---------|
| **App name** | Carmakler |
| **Short description** (80 chars) | Prodej aut s maklerem — autobazary, autodily, investice do vozidel |
| **Category** | Auto & Vehicles |
| **Content rating** | IARC — Everyone |
| **Privacy Policy URL** | https://carmakler.cz/ochrana-osobnich-udaju |

### Full description
Same as iOS description above.

---

## Data Safety / App Privacy

### Data collected

| Data type | Purpose | Shared with third parties |
|-----------|---------|--------------------------|
| Email | Account, authentication | No |
| Name | Account, profile | With brokers (BUYER→BROKER only) |
| Phone | Contact, lead management | With brokers |
| Photos | Vehicle/parts listings | Public (listings) |
| Approximate location | Regional filtering | No |
| Device tokens | Push notifications | Expo Push Service |
| Biometric | Authentication (local only) | No, never leaves device |

### Security practices
- Data encrypted in transit (HTTPS)
- Authentication via JWT tokens
- Biometric data stored locally (expo-secure-store, Keychain/Keystore)
- User can request data deletion (GDPR)

---

## Assets Checklist (for designer)

Designer needs to provide production-quality versions of:

- [ ] `icon.png` (1024x1024, no alpha) — Currently using upscaled icon-512 from web. Production should be vector-rendered at 1024px.
- [ ] `adaptive-icon.png` (1024x1024, with alpha) — White logo on transparent, centered in 66% safe zone.
- [ ] `splash.png` (1284x2778) — Orange #F97316 bg, white logo centered. Consider adding "Carmakler" text below logo.
- [ ] `notification-icon.png` (96x96, monochrome white on transparent) — Simplified shield silhouette, readable at 24x24dp.
- [ ] Feature Graphic (1024x500) — For Google Play. Orange gradient + logo + tagline.
- [ ] Screenshots: 4x iPhone 6.7" (1290x2796), 2x Android (1080x1920 min)

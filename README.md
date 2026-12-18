# Mellotech

Statická webová prezentace studentského raketového týmu **Mellotech**.

Web je čisté HTML/CSS (bez build kroku), aby šel jednoduše upravovat a nasazovat.

## Struktura

```text
.
├── index.html          # Hlavní stránka
├── obc.html            # Detail Cassiopeia OBC RevC.1
├── join.html           # Kontakt / přidej se
├── discord.html        # Přesměrování na Discord
├── styles.css          # Sdílené styly
├── assets/             # Obrázky, logo, favicon
├── .github/workflows/  # GitHub Pages deploy
└── .gitlab-ci.yml      # GitLab Pages deploy
```

## Lokální náhled

Stačí otevřít `index.html` v prohlížeči, nebo spustit jednoduchý server:

```bash
python3 -m http.server 8000
```

Pak otevři `http://localhost:8000`.

## Nasazení

- **GitHub Pages**: workflow `.github/workflows/deploy.yml` nasadí statické soubory při pushi na `main`.
- **GitLab Pages**: `.gitlab-ci.yml` zkopíruje statické soubory do `public/`.

Pokud se web hostuje pod subcestou (např. GitHub Pages projektový web), zkontroluj odkazy na assety. Aktuální verze používá relativní cesty (`./assets/...`, `./styles.css`), takže funguje jak na root doméně, tak pod subcestou.

## Obsah / aktualizace

- Texty jsou přímo v HTML souborech.
- Obrázky a loga jsou v `assets/`.
- OBC informace vycházejí z projektu [Cassiopeia OBC RevC.1](https://gitlab.com/yspace-rocket/cassiopeia/obc-2.0).

## Kontakt

- bedrich.brezina09@gmail.com
- simon.balog@spseol.cz
- https://discord.gg/NTPgKwrTaH

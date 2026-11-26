# 🍳 Kajarulett – Családi ételkerék

Egyszerű, adatbázis nélküli, fix adatokkal működő webes alkalmazás az otthoni étellistátokhoz. Kifejezetten úgy készült, hogy build lépés nélkül, közvetlenül **GitHub Pages**-en hosztolható legyen.

## Főbb funkciók
- **Kajarulett kerék:** Animált szerencsekerék, amely véletlenszerűen sorsol az aktív ételek közül.
- **Lista mód kapcsoló:** Pörgetés előtt választható, hogy **csak a saját CSV-listátokból**, vagy a népszerű ételekkel **kiegészített listából** sorsoljon az app.
- **Kategória választó:** Pörgethetsz minden kategóriából egyszerre, vagy külön csak a *Főételek*, *Levesek*, *Tészták*, *Desszertek*, *Köretek*, *Reggelik*, *Ünnepi* ételekből.
- **Automatikus köretajánlás:** Ha főétel (vagy köretet igénylő ünnepi fogás) jön ki, a rendszer automatikusan ajánl hozzá passzoló köretet az aktív lista köretei közül (külön újrasorsolható a **Másik köret** gombbal).
- **Étellista áttekintése:** Ékezet-független kereső és forrás szerinti szűrés.

## Hosztolás GitHub Pages-en

1. Töltsd fel a repó fájljait (`index.html`, `styles.css`, `app.js`, `data.js`, `README.md`) a GitHub repód `main` ágára.
2. A GitHubon nyisd meg a repó **Settings** → **Pages** menüpontját.
3. A **Build and deployment** résznél:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` és `/ (root)`
4. Kattints a **Save** gombra. Pár perc múlva a GitHub kiírja a publikus URL-t (pl. `https://<felhasznalonev>.github.io/Foods/`).

## Helyi kipróbálás
A projekt semmilyen külső csomagot vagy szervert nem igényel: az `index.html` fájl közvetlenül megnyitható bármely böngészőben.

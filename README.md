# Kūbe : publications

Binaires officiels de **Kūbe OS** et de ses apps Android. Le code source est développé à part ; ce dépôt ne
contient que ce qui est distribué.

## Apps Android

- **Kūbe Installeur** (`kube-installeur-<version>.apk`) : installez-le en premier. Il télécharge Kūbe
  Compagnon depuis ce dépôt, vérifie son empreinte SHA-256 et sa signature, puis l'installe.
- **Kūbe Compagnon** (`kube-compagnon-<version>.apk`) : l'app qui relie le téléphone à la montre. Elle se
  met ensuite à jour seule depuis ce dépôt.

Releases : tags `compagnon-v<version>`. Dernière version, lue par les apps :
[`android/compagnon.json`](android/compagnon.json) (version, lien, SHA-256, taille, Android minimal, notes
en français, anglais et indonésien, empreinte du certificat de signature).

Vérifier un APK à la main :

- empreinte du fichier : `Get-FileHash .\kube-compagnon-<version>.apk -Algorithm SHA256` (Windows) ou
  `sha256sum kube-compagnon-<version>.apk` ;
- certificat : `apksigner verify --print-certs kube-compagnon-<version>.apk`, la ligne
  `certificate SHA-256 digest` doit égaler `cert_sha256` du manifeste. Il ne change jamais d'une version à
  l'autre.

## Firmwares

Les firmwares de la montre sont publiés ici sous leurs propres tags ; aucune famille ne dépend de la release
marquée « Latest ».

---

*English:* official binaries of Kūbe OS and its Android apps. Install **Kūbe Installer** first: it downloads
Kūbe Companion from this repository, checks its SHA-256 and signature, then installs it. The companion then
updates itself from here. Latest Android release: `android/compagnon.json`.

*Bahasa Indonesia:* biner resmi Kūbe OS dan aplikasi Android-nya. Pasang **Kūbe Installer** terlebih dahulu:
aplikasi ini mengunduh Kūbe Pendamping dari repositori ini, memeriksa SHA-256 dan tanda tangannya, lalu
memasangnya.

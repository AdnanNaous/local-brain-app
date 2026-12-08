# Local Brain font assets

90 distinct families, self-hosted from official Google Fonts delivery.
Regular (400) faces are included; browsers may synthesize bold and italic.
Latin and Latin Extended subsets are included, plus Arabic subsets where available.

The application never needs to contact Google to render these files. CSS loads only the families and Unicode subsets actually used.

Build: `node scripts/build-font-assets.mjs`. Existing manifests pin source URLs and SHA-256 hashes; `--refresh` updates upstream releases.

Sources: [Google Fonts](https://github.com/google/fonts), [Google Fonts CSS API](https://developers.google.com/fonts/docs/css2).
The corresponding license text is preserved in each family directory. Full asset provenance and hashes are in `manifest.json`.

| Family | Local license | Upstream license |
| --- | --- | --- |
| Inter | [inter/OFL.txt](inter/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt) |
| Roboto | [roboto/OFL.txt](roboto/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/OFL.txt) |
| Open Sans | [open-sans/OFL.txt](open-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/opensans/OFL.txt) |
| Lato | [lato/OFL.txt](lato/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/lato/OFL.txt) |
| Montserrat | [montserrat/OFL.txt](montserrat/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat/OFL.txt) |
| Poppins | [poppins/OFL.txt](poppins/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/OFL.txt) |
| Nunito | [nunito/OFL.txt](nunito/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/nunito/OFL.txt) |
| Raleway | [raleway/OFL.txt](raleway/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/raleway/OFL.txt) |
| Ubuntu | [ubuntu/UFL.txt](ubuntu/UFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ufl/ubuntu/UFL.txt) |
| Merriweather | [merriweather/OFL.txt](merriweather/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/merriweather/OFL.txt) |
| Playfair Display | [playfair-display/OFL.txt](playfair-display/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/OFL.txt) |
| Lora | [lora/OFL.txt](lora/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/lora/OFL.txt) |
| PT Serif | [pt-serif/OFL.txt](pt-serif/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ptserif/OFL.txt) |
| Libre Baskerville | [libre-baskerville/OFL.txt](libre-baskerville/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/librebaskerville/OFL.txt) |
| Crimson Text | [crimson-text/OFL.txt](crimson-text/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/crimsontext/OFL.txt) |
| EB Garamond | [eb-garamond/OFL.txt](eb-garamond/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ebgaramond/OFL.txt) |
| Cormorant Garamond | [cormorant-garamond/OFL.txt](cormorant-garamond/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/OFL.txt) |
| Bitter | [bitter/OFL.txt](bitter/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/bitter/OFL.txt) |
| Spectral | [spectral/OFL.txt](spectral/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/spectral/OFL.txt) |
| Alegreya | [alegreya/OFL.txt](alegreya/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/alegreya/OFL.txt) |
| Vollkorn | [vollkorn/OFL.txt](vollkorn/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/vollkorn/OFL.txt) |
| Noto Serif | [noto-serif/OFL.txt](noto-serif/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/notoserif/OFL.txt) |
| Noto Sans | [noto-sans/OFL.txt](noto-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/notosans/OFL.txt) |
| Source Sans 3 | [source-sans-3/OFL.txt](source-sans-3/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/sourcesans3/OFL.txt) |
| Source Serif 4 | [source-serif-4/OFL.txt](source-serif-4/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/OFL.txt) |
| Work Sans | [work-sans/OFL.txt](work-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/worksans/OFL.txt) |
| DM Sans | [dm-sans/OFL.txt](dm-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/dmsans/OFL.txt) |
| Manrope | [manrope/OFL.txt](manrope/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt) |
| Rubik | [rubik/OFL.txt](rubik/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/rubik/OFL.txt) |
| Karla | [karla/OFL.txt](karla/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/karla/OFL.txt) |
| Mulish | [mulish/OFL.txt](mulish/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/mulish/OFL.txt) |
| Quicksand | [quicksand/OFL.txt](quicksand/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/quicksand/OFL.txt) |
| Comfortaa | [comfortaa/OFL.txt](comfortaa/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/comfortaa/OFL.txt) |
| Josefin Sans | [josefin-sans/OFL.txt](josefin-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/josefinsans/OFL.txt) |
| Barlow | [barlow/OFL.txt](barlow/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/barlow/OFL.txt) |
| Barlow Condensed | [barlow-condensed/OFL.txt](barlow-condensed/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/OFL.txt) |
| Oswald | [oswald/OFL.txt](oswald/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/OFL.txt) |
| Bebas Neue | [bebas-neue/OFL.txt](bebas-neue/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/bebasneue/OFL.txt) |
| Anton | [anton/OFL.txt](anton/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/anton/OFL.txt) |
| Archivo | [archivo/OFL.txt](archivo/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/OFL.txt) |
| Archivo Narrow | [archivo-narrow/OFL.txt](archivo-narrow/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/archivonarrow/OFL.txt) |
| Fjalla One | [fjalla-one/OFL.txt](fjalla-one/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/fjallaone/OFL.txt) |
| Titillium Web | [titillium-web/OFL.txt](titillium-web/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/titilliumweb/OFL.txt) |
| Exo 2 | [exo-2/OFL.txt](exo-2/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/exo2/OFL.txt) |
| Rajdhani | [rajdhani/OFL.txt](rajdhani/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/rajdhani/OFL.txt) |
| Space Grotesk | [space-grotesk/OFL.txt](space-grotesk/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/OFL.txt) |
| Sora | [sora/OFL.txt](sora/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/sora/OFL.txt) |
| Outfit | [outfit/OFL.txt](outfit/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/outfit/OFL.txt) |
| Urbanist | [urbanist/OFL.txt](urbanist/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/urbanist/OFL.txt) |
| Lexend | [lexend/OFL.txt](lexend/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/lexend/OFL.txt) |
| Plus Jakarta Sans | [plus-jakarta-sans/OFL.txt](plus-jakarta-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/plusjakartasans/OFL.txt) |
| Figtree | [figtree/OFL.txt](figtree/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/figtree/OFL.txt) |
| Red Hat Display | [red-hat-display/OFL.txt](red-hat-display/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/redhatdisplay/OFL.txt) |
| Red Hat Text | [red-hat-text/OFL.txt](red-hat-text/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/redhattext/OFL.txt) |
| Public Sans | [public-sans/OFL.txt](public-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/publicsans/OFL.txt) |
| IBM Plex Sans | [ibm-plex-sans/OFL.txt](ibm-plex-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/OFL.txt) |
| IBM Plex Serif | [ibm-plex-serif/OFL.txt](ibm-plex-serif/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexserif/OFL.txt) |
| IBM Plex Mono | [ibm-plex-mono/OFL.txt](ibm-plex-mono/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexmono/OFL.txt) |
| Roboto Mono | [roboto-mono/OFL.txt](roboto-mono/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/robotomono/OFL.txt) |
| Source Code Pro | [source-code-pro/OFL.txt](source-code-pro/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/sourcecodepro/OFL.txt) |
| JetBrains Mono | [jetbrains-mono/OFL.txt](jetbrains-mono/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/OFL.txt) |
| Fira Code | [fira-code/OFL.txt](fira-code/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/firacode/OFL.txt) |
| Fira Sans | [fira-sans/OFL.txt](fira-sans/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/firasans/OFL.txt) |
| Inconsolata | [inconsolata/OFL.txt](inconsolata/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/inconsolata/OFL.txt) |
| Space Mono | [space-mono/OFL.txt](space-mono/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/OFL.txt) |
| Cousine | [cousine/OFL.txt](cousine/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/cousine/OFL.txt) |
| Dancing Script | [dancing-script/OFL.txt](dancing-script/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/dancingscript/OFL.txt) |
| Pacifico | [pacifico/OFL.txt](pacifico/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/pacifico/OFL.txt) |
| Caveat | [caveat/OFL.txt](caveat/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/caveat/OFL.txt) |
| Kalam | [kalam/OFL.txt](kalam/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/kalam/OFL.txt) |
| Patrick Hand | [patrick-hand/OFL.txt](patrick-hand/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhand/OFL.txt) |
| Shadows Into Light | [shadows-into-light/OFL.txt](shadows-into-light/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/shadowsintolight/OFL.txt) |
| Indie Flower | [indie-flower/OFL.txt](indie-flower/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/indieflower/OFL.txt) |
| Permanent Marker | [permanent-marker/LICENSE.txt](permanent-marker/LICENSE.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/apache/permanentmarker/LICENSE.txt) |
| Satisfy | [satisfy/LICENSE.txt](satisfy/LICENSE.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/apache/satisfy/LICENSE.txt) |
| Sacramento | [sacramento/OFL.txt](sacramento/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/sacramento/OFL.txt) |
| Great Vibes | [great-vibes/OFL.txt](great-vibes/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/greatvibes/OFL.txt) |
| Amatic SC | [amatic-sc/OFL.txt](amatic-sc/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/amaticsc/OFL.txt) |
| Cairo | [cairo/OFL.txt](cairo/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/cairo/OFL.txt) |
| Tajawal | [tajawal/OFL.txt](tajawal/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/tajawal/OFL.txt) |
| Amiri | [amiri/OFL.txt](amiri/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/OFL.txt) |
| Noto Naskh Arabic | [noto-naskh-arabic/OFL.txt](noto-naskh-arabic/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/notonaskharabic/OFL.txt) |
| Noto Sans Arabic | [noto-sans-arabic/OFL.txt](noto-sans-arabic/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/OFL.txt) |
| IBM Plex Sans Arabic | [ibm-plex-sans-arabic/OFL.txt](ibm-plex-sans-arabic/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsansarabic/OFL.txt) |
| Almarai | [almarai/OFL.txt](almarai/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/almarai/OFL.txt) |
| Changa | [changa/OFL.txt](changa/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/changa/OFL.txt) |
| El Messiri | [el-messiri/OFL.txt](el-messiri/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/elmessiri/OFL.txt) |
| Lateef | [lateef/OFL.txt](lateef/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/lateef/OFL.txt) |
| Scheherazade New | [scheherazade-new/OFL.txt](scheherazade-new/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/scheherazadenew/OFL.txt) |
| Markazi Text | [markazi-text/OFL.txt](markazi-text/OFL.txt) | [Source](https://raw.githubusercontent.com/google/fonts/main/ofl/markazitext/OFL.txt) |

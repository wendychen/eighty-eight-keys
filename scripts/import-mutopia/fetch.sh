#!/usr/bin/env bash
# Downloads the Mutopia Project sources used by convert.py into DIR (default: ./mutopia-src).
# Each piece goes in its own folder. Files are only read as data; nothing downloaded is executed.
set -euo pipefail
DIR="${1:-mutopia-src}"
F=https://www.mutopiaproject.org/ftp
get() { mkdir -p "$DIR/$1"; for u in "${@:2}"; do curl -sfL -o "$DIR/$1/$(basename "$u")" "$u"; done; }
unz() { mkdir -p "$DIR/$1/x"; for z in "$DIR/$1"/*.zip; do unzip -oq "$z" -d "$DIR/$1/x"; done; }

get gymnopedie   $F/SatieE/gymnopedie_1/gymnopedie_1.mid
get furelise     $F/BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.mid
get prelude      $F/BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.mid
get mountain     $F/GriegE/O46/Dans_l_antre_du_roi_de_la_montagne/Dans_l_antre_du_roi_de_la_montagne.mid
get greensleeves $F/Traditional/GreensleevesAcc/GreensleevesAcc.mid
get minuet       $F/BachJS/BWVAnh114/anna-magdalena-04/anna-magdalena-04.mid
get moonlight    $F/BeethovenLv/O27/moonlight/moonlight-mids.zip && unz moonlight
get brahms       $F/BrahmsJ/O49/Wiegenlied/Wiegenlied-mids.zip && unz brahms
get canon3       $F/PachelbelJ/Canon_per_3_Violini_e_Basso/Canon_per_3_Violini_e_Basso-mids.zip && unz canon3
echo "Downloaded to $DIR"

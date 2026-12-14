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
get entertainer  $F/JoplinS/entertainer/entertainer.mid
get maple        $F/JoplinS/maple/maple.mid
get turca        $F/MozartWA/KV331/KV331_3_RondoAllaTurca/KV331_3_RondoAllaTurca.mid
get minute       $F/ChopinFF/O64/chopin_valse_op64_no1/chopin_valse_op64_no1.mid
get clair        $F/DebussyC/L75/debussy_Ste_Bergamesq_Clair/debussy_Ste_Bergamesq_Clair.mid
get arabesque    $F/DebussyC/L66/debussy_Arabesque_1/debussy_Arabesque_1.mid
get chopin4      $F/ChopinFF/O28/Chop-28-4/Chop-28-4.mid
get chopin7      $F/ChopinFF/O28/Chop-28-7/Chop-28-7.mid
get amazing      $F/Anonymous/new_britain/new_britain.mid
get adeste       $F/WadeJF/adeste_fideles/adeste_fideles.mid
get chopin6     $F/ChopinFF/O28/Chop-28-6/Chop-28-6.mid
get chopin15    $F/ChopinFF/O28/Chop-28-15/Chop-28-15.mid
get chopin20    $F/ChopinFF/O28/Chop-28-20/Chop-28-20.mid
get bethena     $F/JoplinS/bethena/bethena.mid
get breeze      $F/JoplinS/a-breeze-from-alabama/a-breeze-from-alabama.mid
get easywinners $F/JoplinS/winners/winners.mid
get elite       $F/JoplinS/EliteSyncopations/EliteSyncopations.mid
get pineapple   $F/JoplinS/PineappleRag/PineappleRag.mid
get searchlight $F/JoplinS/search/search.mid
get sunflower   $F/JoplinS/sun-flower-slow-drag/sun-flower-slow-drag.mid
get solace      $F/JoplinS/solace/solace.mid
get sugarcane   $F/JoplinS/sugar-cane/sugar-cane.mid
get hardtimes   $F/FosterSC/hardtimes/hardtimes-mids.zip && unz hardtimes
get homesweet   $F/BishopHR/homeshome/homeshome.mid
get loreley     $F/SilcherF/loreley/loreley.mid
get oaken       $F/KiallmarkGF/oakbucket/oakbucket.mid
echo "Downloaded to $DIR"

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
get stars-and-stripes-forever      $F/SousaJP/TheStarsAndStripesForever/TheStarsAndStripesForever.mid
get liberty-bell-march             $F/SousaJP/TheLibertyBell/TheLibertyBell.mid
get the-gladiator                  $F/SousaJP/TheGladiator/TheGladiator.mid
get invincible-eagle               $F/SousaJP/TheInvincibleEagle/TheInvincibleEagle.mid
get transit-of-venus               $F/SousaJP/TransitOfVenus/TransitOfVenus.mid
get king-cotton                    $F/SousaJP/KingCotton/KingCotton.mid
get haydn-sonata-g-allegro         $F/HaydnFJ/HOB-XVI-27/hob-xvi-27-i-allegro-con-brio/hob-xvi-27-i-allegro-con-brio.mid
get haydn-sonata-g-presto          $F/HaydnFJ/HOB-XVI-27/hob-xvi-27-iii-presto/hob-xvi-27-iii-presto.mid
get haydn-sonata-e-flat-allegro    $F/HaydnFJ/HOB-XVI-28/hob-xvi-28-i-allegro-moderato/hob-xvi-28-i-allegro-moderato.mid
get haydn-sonata-e-flat-presto     $F/HaydnFJ/HOB-XVI-28/hob-xvi-28-iii-presto/hob-xvi-28-iii-presto.mid
get handel-toccata                 $F/HandelGF/Aylesford/04-toccata/04-toccata.mid
get handel-allegro                 $F/HandelGF/Aylesford/11-allegro/11-allegro.mid
get handel-concerto                $F/HandelGF/Aylesford/07-concerto/07-concerto.mid
get handel-gavotte                 $F/HandelGF/Aylesford/03-gavotte/03-gavotte.mid
get handel-entree                  $F/HandelGF/Aylesford/02-entree/02-entree.mid
get handel-impertinence            $F/HandelGF/Aylesford/06-impertinence/06-impertinence.mid
get les-sauvages                   $F/RameauJP/sauvages/sauvages.mid
get rameau-tambourin               $F/RameauJP/tambourin/tambourin.mid
get scarlatti-sonata-c             $F/ScarlattiD/ds_sonate_c/ds_sonate_c.mid
get romanian-folk-dance            $F/BartokB/rom_folk_dance_1_bartok/rom_folk_dance_1_bartok.mid
get kuhlau-sonatina-allegro        $F/KuhlauF/O20/sonatine-1-allegro/sonatine-1-allegro.mid
get kuhlau-sonatina-andante        $F/KuhlauF/O20/sonatine-1-andante/sonatine-1-andante.mid
get kuhlau-sonatina-rondo          $F/KuhlauF/O20/sonatine-1-rondo/sonatine-1-rondo.mid
get march-of-the-wooden-soldiers   $F/TchaikovskyPI/O39/05MarchOfTheWoodenSoldiers/05MarchOfTheWoodenSoldiers.mid
get seasons-february               $F/TchaikovskyPI/O37/Tschaikowsky-op37.2/Tschaikowsky-op37.2.mid
get seasons-august                 $F/TchaikovskyPI/O37/Tschaikowsky-op37.8/Tschaikowsky-op37.8.mid
get la-chasse                      $F/BurgmullerJFF/O100/25EF-09/25EF-09.mid
get le-courant-limpide             $F/BurgmullerJFF/O100/25EF-07/25EF-07.mid
get la-petite-reunion              $F/BurgmullerJFF/O100/25EF-04/25EF-04.mid
get progres                        $F/BurgmullerJFF/O100/25EF-06/25EF-06.mid
get l-adieu                        $F/BurgmullerJFF/O100/25EF-12/25EF-12.mid
get burgmuller-ballade             $F/BurgmullerJFF/O100/25EF-15/25EF-15.mid
get tendre-fleur                   $F/BurgmullerJFF/O100/25EF-10/25EF-10.mid
get czerny-study-4                 $F/CzernyC/O840/op840-4/op840-4.mid
get czerny-study-8                 $F/CzernyC/O840/op840-8/op840-8.mid
get czerny-study-9                 $F/CzernyC/O840/op840-9/op840-9.mid
get czerny-study-10                $F/CzernyC/O840/op840-10/op840-10.mid
get mendelssohn-presto-op102-3     $F/Mendelssohn-BartholdyF/O102/SongWW_opus102no3/SongWW_opus102no3.mid
get mendelssohn-scherzo-e-minor    $F/Mendelssohn-BartholdyF/O16/mendelssohn-scherzo-eminor/mendelssohn-scherzo-eminor.mid
get mendelssohn-volkslied          $F/Mendelssohn-BartholdyF/O53/SongWW_opus53no5/SongWW_opus53no5.mid
get traviata-brindisi              $F/VerdiG/Traviata_02/Traviata_02.mid
get traviata-gypsies               $F/VerdiG/Traviata_11/Traviata_11.mid
get schubert-impromptu-e-flat      $F/SchubertF/D899/SchubertF-D899-2-Impromptu/SchubertF-D899-2-Impromptu.mid
get moment-musical-3               $F/SchubertF/D780/MomentsNo3/MomentsNo3.mid
get hungarian-melody               $F/SchubertF/D817/Ungarische/Ungarische.mid
get scriabin-prelude-c             $F/ScriabinA/O11/Scriabin_prelude_op11no1/Scriabin_prelude_op11no1.mid
get wanhal-rondo                   $F/WanhalJ/O42/wanhal-rondo/wanhal-rondo.mid
get pleyel-rondo                   $F/PleyelIJ/pleyel-menuett/pleyel-menuett.mid
get la-gracieuse                   $F/BurgmullerJFF/O100/25EF-08/25EF-08.mid
get la-pastorale                   $F/BurgmullerJFF/O100/25EF-03/25EF-03.mid
get czerny-study-7                 $F/CzernyC/O840/op840-7/op840-7.mid
get handel-sonatina                $F/HandelGF/HWV585/sonatina-in-b-flat-major/sonatina-in-b-flat-major.mid
echo "Downloaded to $DIR"

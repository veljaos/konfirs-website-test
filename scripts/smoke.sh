#!/usr/bin/env bash
#
# Every address the platform answers at, checked against the status it should
# answer with. Run it against a dev server: `pnpm dev` in one terminal,
# `pnpm smoke` in another.
#
# It is deliberately curl and nothing else. A route that 404s because a host
# does not serve it is as much a part of the design as one that 200s, and this
# is the cheapest way to see both at once.
set -u

BASE=${BASE:-http://127.0.0.1:3100}
failures=0

check() { # host path expected
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "Host: $1" "$BASE$2")
  if [ "$code" = "$3" ]; then
    printf '  ok  %-3s %s%s\n' "$code" "$1" "$2"
  else
    printf 'FAIL  %-3s (want %s) %s%s\n' "$code" "$3" "$1" "$2"
    failures=$((failures + 1))
  fi
}

W=www.konfirs.localhost
L=liro.konfirs.localhost
I=intelligence.konfirs.localhost
N=insights.konfirs.localhost
A=akademija.konfirs.localhost

echo 'Home pages'
for h in $W $L $I $N $A; do check "$h" / 200; done

echo 'Pages an editor writes'
check $W /racunovodstvo 200
check $W /administracija 200
check $W /konsalting 200
check $W /znanje 200
check $W /prelazak 200
check $W /kalkulatori 200
check $W /dokumenti 200
check $W /baza-znanja 200
check $W /pravno/privatnost 200
check $L /poredjenje/excel 200
check $I /studije 200
check $N /kako-citati-bilans 200
check $A /kursevi 200

echo 'Routes the application renders'
check $W /blog 200
check $W /blog/kada-ulazim-u-pdv 200
check $W /blog/rss.xml 200
check $W /kalkulatori/pausalni-porez 200
check $W /dokumenti/ugovor-o-delu 200
check $W /knjigovodstvo-za/it-i-programiranje 200
check $W /kalendar-rokova 200
check $W /kalendar-rokova.ics 200
check $W /upitnik 200
check "$W" '/upitnik?kind=prelazak' 200
check $W /pausal-ili-doo 200
check "$W" '/pausal-ili-doo?promet=under&klijenti=domestic&troskovi=low&zaposleni=no&partneri=no' 200
check $W /bilten/potvrda 200
check $N /recnik 200
check $N /kako-citati-bilans 200

echo 'Routes a host does not serve'
check $L /upitnik 404
check $I /upitnik 404
check $W /recnik 404
check $W /kako-citati-bilans 404
check $L /kalkulatori/pausalni-porez 404

echo 'Pages the redesign removed'
check $W /cenovnik 404
check $W /tim 404
check $W /knjigovodstvo 404

echo 'Endpoints'
check $W /api/og 200
check $W /api/preview 401
check $W /api/newsletter/confirm 303
check $W /api/upload 200
check $W /api/health 200
check $W /robots.txt 200
check $W /sitemap.xml 200
check $N /sitemap.xml 200

echo 'Search'
check $W /pretraga 200
check $W '/pretraga?q=porez' 200
check $N /pretraga 200
check $W /bilten 200
check $N /bilten 200
check $W /knjigovodstvo-za 200

echo
if [ "$failures" -eq 0 ]; then
  echo 'All addresses answered as they should.'
else
  echo "$failures address(es) answered wrongly."
  exit 1
fi

# usage: many.sh v...   (voice-time seconds)
rm -f st/*; T=$(python3 -c "
import sys
print(*[round(float(v)+3.2+2.4*sum(float(v)>p for p in(287.9,292.72,300.0)),2) for v in sys.argv[1:]])" "$@"); set -- $T; n=$(( ($#+3)/4 )); while [ $# -gt 0 ]; do node r.js s ${@:1:$n} & if [ $# -gt $n ]; then shift $n; else shift $#; fi; done; wait; python3 sh3.py

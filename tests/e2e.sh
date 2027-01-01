#!/usr/bin/env bash
# Runs the built program as a server, a machine with two pretend phones, and a borrower, all on this
# computer. Usage: tests/e2e.sh <program>
set -euo pipefail
program=$(realpath "$1")
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d /tmp/android-fleet-e2e-XXXXXX)
api=$((20000 + RANDOM % 20000))
page=$((api + 1))
pids=()
cleanup() {
    status=$?
    for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
    for pid in "${pids[@]}"; do wait "$pid" 2>/dev/null || true; done
    if [ $status -ne 0 ]; then tail -n 20 "$work"/*.log >&2 || true; fi
    find "$work" -delete
    exit $status
}
trap cleanup EXIT

fail() { echo "FAILED: $1" >&2; exit 1; }
# Read through EOF so a match does not break the command producing the output.
matches() { grep "$1" >/dev/null; }
# Tries a command for up to ten seconds.
until_ok() { for _ in $(seq 100); do "$@" >/dev/null 2>&1 && return 0; sleep 0.1; done; fail "$*"; }
owner() { curl -fsS -H 'x-forwarded-user: owner' -H 'x-android-fleet: 1' "$@"; }

export AGENT=1 TMPDIR=$work ANDROID_FLEET_OWNER=e2e
export ANDROID_FLEET_ADB=$work/adb ANDROID_FLEET_AAPT2=$here/fake-aapt2 XDG_CACHE_HOME=$work/cache
unset ANDROID_FLEET_URL ANDROID_FLEET_TOKEN
export ANDROID_FLEET_REQUIRE_REF=false
ln -s "$here/fake-adb" "$work/adb"
for serial in S7 S8; do
    mkdir "$work/$serial"
    printf '[ro.product.model]: [Pixel %s]\n[ro.build.version.release]: [16]\n[ro.build.version.sdk]: [36]\n[ro.product.cpu.abilist]: [arm64-v8a]\nfeature:android.hardware.nfc\n' "${serial#S}" >"$work/$serial/facts"
    printf '  USB powered: true\n  level: 90\n  temperature: 300\n' >"$work/$serial/battery"
    echo com.kept >"$work/$serial/packages"
    printf PNG >"$work/$serial/screen.png"
    echo "log of $serial" >"$work/$serial/log"
    printf 'INSTRUMENTATION_STATUS_CODE: 0\nINSTRUMENTATION_CODE: -1\n' >"$work/$serial/instrument"
done
printf 'S7 device usb:1-1 model:Pixel_7 transport_id:1\nS8 device usb:1-2 model:Pixel_8 transport_id:2\n' >"$work/devices"
printf "package: name='com.app'\nlaunchable-activity: name='com.app.Main'\n" >"$work/app.apk"
printf "package: name='com.app.test'\n" >"$work/tests.apk"

"$program" server run --data-dir "$work/state" --public-url "http://127.0.0.1:$api" --api-port $api --page-port $page >"$work/server.log" 2>&1 &
pids+=($!)
until_ok curl -fs "http://127.0.0.1:$page/health"

# A browser sends the cookies of every app on the same domain, and proxies add header lines.
cookies=$(printf '%030000d' 0)
owner -o /dev/null -H "cookie: other=$cookies" "http://127.0.0.1:$page/api/fleet" || fail "a page request with large cookies"
lines=()
for n in $(seq 60); do lines+=(-H "x-added-$n: 1"); done
owner -o /dev/null "${lines[@]}" "http://127.0.0.1:$page/api/fleet" || fail "a page request with many header lines"

# Signs a configuration directory in, approving it the way the page does.
approve() {
    local code
    for _ in $(seq 100); do
        code=$(owner "http://127.0.0.1:$page/api/fleet" | sed -n 's/.*"sign_ins":\[{"code":"\([^"]*\)".*/\1/p')
        [ -n "$code" ] && { owner -X POST -d '{"approve":true}' "http://127.0.0.1:$page/api/sign-ins/$code" >/dev/null; return; }
        sleep 0.1
    done
    fail "no sign-in to approve"
}
export ANDROID_FLEET_CONFIG_DIR=$work/config
"$program" login "http://127.0.0.1:$api" --name laptop --no-browser >"$work/login.log" 2>&1 &
login=$!
until grep -q '?code=' "$work/login.log"; do sleep 0.1; done
# A command that is stopped goes on with the same link when it is run again.
kill $login
wait $login 2>/dev/null || true
"$program" login "http://127.0.0.1:$api" --name laptop --no-browser >"$work/login-again.log" 2>&1 &
login=$!
until grep -q '?code=' "$work/login-again.log"; do sleep 0.1; done
[ "$(grep -o 'code=.*' "$work/login.log")" = "$(grep -o 'code=.*' "$work/login-again.log")" ] || fail "a repeated login made a new link"
kill $login
wait $login 2>/dev/null || true
approve
"$program" login "http://127.0.0.1:$api" --name laptop --no-browser >"$work/login.log" 2>&1 || fail "login"
[ ! -e "$work/config/waiting-login.json" ] || fail "an answered sign-in was kept"
AGENT=0 "$program" whoami | matches '^laptop on' || fail "whoami"
[ "$(stat -c %a "$work/config" 2>/dev/null || stat -f %Lp "$work/config")" = 700 ] || fail "the sign-in is readable by others"

# The host's own sign-in, made the way `host setup` makes it but without touching this computer.
device=$(curl -fsS -d '{"name":"desk","host":true}' "http://127.0.0.1:$api/api/cli/sign-in" | sed 's/.*"device":"\([^"]*\)".*/\1/')
approve
token=$(curl -fsS -d "{\"device\":\"$device\"}" "http://127.0.0.1:$api/api/cli/sign-in/check" | sed 's/.*"token":"\([^"]*\)".*/\1/')
printf '{"url":"http://127.0.0.1:%s","token":"%s","name":"desk"}' "$api" "$token" >"$work/config/host.json"
# It offers emulators too, from a pretend SDK. The other system name spares this computer's
# virtualization from being needed.
export ANDROID_HOME=$work/sdk
mkdir -p "$work/bin" "$work/sdk/emulator" "$work/sdk/platform-tools"
ln -s "$here/fake-emulator" "$work/sdk/emulator/emulator"
ln -s "$here/fake-adb" "$work/sdk/platform-tools/adb"
for abi in x86_64 arm64-v8a; do
    mkdir -p "$work/sdk/system-images/android-37.0/google_apis/$abi"
    printf 'Pkg.Revision=7\nAndroidVersion.ApiLevel=37.0\nSystemImage.Abi=%s\nSystemImage.TagId=google_apis\n' $abi >"$work/sdk/system-images/android-37.0/google_apis/$abi/source.properties"
done
printf '#!/bin/sh\nif [ "$1" = -m ]; then exec %s -m; fi\necho Pretend\n' "$(command -v uname)" >"$work/bin/uname"
chmod +x "$work/bin/uname"
printf '{"slots":2}' >"$work/config/emulators.json"
# With its state saved already, no time is spent on letting a first start settle.
state=$work/cache/android-fleet/emulators/android-37.0-google_apis-r7
mkdir -p "$state.avd"
touch "$state.ini" "$state.avd/saved"
PATH=$work/bin:$PATH "$program" host run >"$work/host.log" 2>&1 &
pids+=($!)

listed() { "$program" phone list | matches "$1"; }
until_ok listed 'Not in the fleet: S8'
"$program" phone add S7 seven >/dev/null
"$program" phone add S8 eight >/dev/null
until_ok listed 'eight.Ready.*Pixel 8'

# Two phones, so two borrowers at once.
"$program" run "$work/app.apk" --for 1s --model 'Pixel 8' --out "$work/one" >"$work/run1.log" 2>&1 &
first=$!
touch "$work/S7/crashes"
code=0; "$program" run "$work/app.apk" --for 0s --phone seven >"$work/run0.log" 2>&1 || code=$?
[ $code = 1 ] && grep -q 'FAIL: seven: the app did not stay open: it closed again' "$work/run0.log" || fail "a crashing app: $code $(cat "$work/run0.log")"
wait $first || fail "run: $(cat "$work/run1.log")"
grep -q 'OK: eight: the app stayed open' "$work/run1.log" || fail "run: $(cat "$work/run1.log")"
grep -q 'log of S8' "$work/one/eight/logcat.txt" || fail "the log was not saved"
[ "$(cat "$work/one/eight/screen.png")" = PNG ] || fail "the picture was not saved"

"$program" run "$work/app.apk" --test-apk "$work/tests.apk" --phones all --out "$work/all" >"$work/run2.log" 2>&1 || fail "run on all: $(cat "$work/run2.log")"
[ "$(grep -c '^OK: .*: 1 passed, 0 failed' "$work/run2.log")" = 2 ] || fail "both phones should pass: $(cat "$work/run2.log")"

code=0; "$program" run "$work/app.apk" --phone seven -- 'echo hello; exit 4' >"$work/run3.log" 2>/dev/null || code=$?
[ $code = 1 ] && grep -q '^hello$' "$work/run3.log" && grep -q 'FAIL: seven: the command ended with status 4' "$work/run3.log" || fail "a failing command: $code"
code=0; "$program" run "$work/app.apk" --feature lidar >"$work/run4.log" 2>&1 || code=$?
[ $code = 3 ] && grep -q 'has no lidar' "$work/run4.log" || fail "an impossible request: $code $(cat "$work/run4.log")"

listed 'Emulators on desk: up to 2 at once, Android 17' || fail "the emulators are not listed"
ANDROID_FLEET_REQUIRE_REF=true "$program" run "$work/app.apk" --emulator 17 --phones 2 --for 0s --ref "t3-thread://v2/11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222" --out "$work/emulated" >"$work/run5.log" 2>&1 || fail "run on emulators: $(cat "$work/run5.log")"
[ "$(grep -c '^OK: emulator-17.*: the app stayed open' "$work/run5.log")" = 2 ] || fail "both emulators should pass: $(cat "$work/run5.log")"
[ "$(find "$work/emulated" -name logcat.txt | wc -l)" -eq 2 ] || fail "each emulator should have its own results"
grep -q 'does not replace a check on a real phone' "$work/run5.log" || fail "the note about real phones"
code=0; "$program" run "$work/app.apk" --emulator 9 >"$work/run6.log" 2>&1 || code=$?
[ $code = 3 ] && grep -q 'only 17' "$work/run6.log" || fail "an unknown emulator: $code $(cat "$work/run6.log")"

code=0; "$program" loan create --phone seven --task '   ' >"$work/blank-task.log" 2>&1 || code=$?
[ "$code" = 2 ] && matches 'Use --task' <"$work/blank-task.log" || fail "a blank loan task: $code"
code=0; ANDROID_FLEET_REQUIRE_REF=true "$program" loan create --phone seven --task 'Review setup' --ref '  ' >"$work/missing-ref.log" 2>&1 || code=$?
[ "$code" = 2 ] && matches 'Give a work reference' <"$work/missing-ref.log" || fail "a missing required reference: $code"
code=0; ANDROID_FLEET_REQUIRE_REF=true "$program" run "$work/app.apk" --phone seven >"$work/run-no-ref.log" 2>&1 || code=$?
[ "$code" = 2 ] && matches 'Give a work reference' <"$work/run-no-ref.log" || fail "run without a required reference: $code"
loan=$(ANDROID_FLEET_REQUIRE_REF=true "$program" loan create --phone seven --task 'Review setup' --ref ' DEV-42 ' 2>/dev/null | cut -f1)
"$program" loan inspect "$loan" | matches '^task: Review setup$' || fail "the loan's task was not recorded"
"$program" loan inspect "$loan" | matches '^reference: DEV-42$' || fail "the loan's reference was not recorded"
"$program" loan install "$loan" "$work/app.apk" | matches 'OK: Installed com.app' || fail "loan install"
code=0; said=$("$program" loan shell "$loan" -- 'echo hi; exit 5') || code=$?
[ $code = 5 ] && [ "$said" = hi ] || fail "loan shell: $code $said"
echo data >"$work/data"
"$program" loan push "$loan" "$work/data" /data/local/tmp/android-fleet/data >/dev/null
"$program" loan pull "$loan" /data/local/tmp/android-fleet/data "$work/back" >/dev/null
cmp "$work/data" "$work/back" || fail "push and pull"
"$program" loan screenshot "$loan" "$work/shot.png" >/dev/null
"$program" loan inspect "$loan" | matches 'time left: ' || fail "loan inspect"
"$program" loan rm "$loan" >/dev/null
until_ok listed 'seven.Ready'
[ "$(cat "$work/S7/packages")" = com.kept ] || fail "the phone was not cleaned"

# The owner watches the phone, takes it from its borrower, uses it and gives it back.
phone=http://127.0.0.1:$page/api/phones/S7
mkdir -p "$work/cache/android-fleet/scrcpy"
touch "$work/cache/android-fleet/scrcpy/scrcpy-server-v5.2"
{
    printf '\200\0\0\0\0\0\002\100\0\0\005\0'
    printf '\100\0\0\0\0\0\0\0\0\0\0\010settings'
    printf '\040\0\0\0\0\0\0\0\0\0\0\015whole picture'
} >"$work/S7/video"
loan=$("$program" loan create --phone seven --task 'Hold it' 2>/dev/null | cut -f1)
"$program" loan shell "$loan" -- 'sleep 60' >"$work/taken.log" 2>&1 &
held=$!
pids+=("$held")
owner -N -o "$work/seen" "$phone/video" 2>/dev/null &
pids+=($!)
until_ok grep -aq 'settings.*whole picture' "$work/seen"
key='{"gestures":[{"kind":"key","key":4}]}'
code=$(curl -s -o /dev/null -w '%{http_code}' -H 'x-forwarded-user: owner' -H 'x-android-fleet: 1' -d "$key" "$phone/gestures")
[ "$code" = 409 ] || fail "the owner's hands on a borrowed phone: $code"
# The borrower only looks again once its command was stopped, and must still learn who stopped it.
kill -STOP $held
code=$(curl -s -o /dev/null -w '%{http_code}' -H 'x-forwarded-user: owner' -H 'x-android-fleet: 1' -d '{"task":" "}' "$phone/take-over")
[ "$code" = 400 ] || fail "takeover without a reason: $code"
owner -o /dev/null -d '{"task":"Check the screen"}' "$phone/take-over"
owner "http://127.0.0.1:$page/api/fleet" | matches '"taken_by":"owner","taken_task":"Check the screen"' || fail "the takeover identity and task were not recorded"
stopped() { owner "http://127.0.0.1:$page/api/loans/$loan" | matches "It was stopped."; }
until_ok stopped
kill -CONT $held
wait $held && fail "the borrower's work should have been stopped"
grep -q 'the owner took over the phone' "$work/taken.log" || fail "the borrower was not told why: $(cat "$work/taken.log")"
owner -o /dev/null -d "$key" "$phone/gestures"
pressed() { od -An -tx1 -v "$work/S7/control" | tr -d ' \n' | matches 0001000000040000000000000000; }
until_ok pressed
listed 'seven.Used by the owner' || fail "the phone is not shown as the owner's"
owner -o /dev/null -X DELETE "http://127.0.0.1:$page/api/loans/$loan"
until_ok listed 'seven.Ready'
AGENT=1 "$program" whoami | matches '^name=laptop$' || fail "whoami for agents"
cp "$work/config/credentials.json" "$work/shared.json"
"$program" logout --local >/dev/null
[ ! -e "$work/config/credentials.json" ] || fail "local logout"
cp "$work/shared.json" "$work/config/credentials.json"
"$program" whoami >/dev/null || fail "a local logout ended the shared sign-in"
"$program" logout >/dev/null
[ ! -e "$work/config/credentials.json" ] || fail "logout"
echo "OK: end to end"

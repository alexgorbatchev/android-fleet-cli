---
name: android-fleet
description: Use when testing an Android app on a real phone, borrowing a phone by name, model, Android version, processor, graphics chip or feature such as NFC, running instrumentation tests on one or all phones, taking screenshots or logs from a borrowed phone, or setting up a machine to lend its phones with android-fleet.
author: alexgorbatchev
metadata:
  created_on: 2026-12-30 11:00
  last_modified: 2026-12-30 13:40
  status: current
---

Set `AGENT=1` for compact output. Results go to stdout and progress to stderr. Phones are borrowed from a server, so the phone need not be on this machine and `adb` is not needed. Use the phone only through `android-fleet`, never through `adb`, even when it is plugged into this machine.

## Test an app

```sh
AGENT=1 android-fleet run app.apk                                         # it opens and stays open for 10 s
AGENT=1 android-fleet run app.apk --test-apk app-tests.apk                # its instrumentation tests
AGENT=1 android-fleet run app.apk --test-apk app-tests.apk --phones all   # on every phone that fits
AGENT=1 android-fleet run app.apk --feature nfc -- 'dumpsys nfc | head'   # a command on the phone
```

`run` borrows a phone, installs the app, tries it, saves results, and returns the phone. It prints one line per phone, `OK: <phone>: ...` or `FAIL: <phone>: ...`, then the failures and the paths of `screen.png`, `logcat.txt` and `tests.txt` or `output.txt`. Open `screen.png` to see what the app showed. `--out <dir>` chooses where they go.

The APK must support the phone's processor, `arm64-v8a` on current phones.

## Work in several steps

```sh
loan=$(AGENT=1 android-fleet loan create --task "Check the map screen" | cut -f1)
AGENT=1 android-fleet loan install "$loan" app.apk
AGENT=1 android-fleet loan launch "$loan" com.example.maps
AGENT=1 android-fleet loan shell "$loan" -- 'input tap 540 1200'
AGENT=1 android-fleet loan screenshot "$loan" map.png
AGENT=1 android-fleet loan rm "$loan"
```

Always end with `loan rm`, also after a failure, because others wait in line. Files belong in `/data/local/tmp/android-fleet`, which is the working directory of `loan shell` and is emptied on return.

- A loan ends after 30 minutes, or 15 minutes after its last command. `loan inspect` shows the time left.
- For longer, use `--limit 2h --why "..."` with `run` or `loan create`, or `loan extend <loan> 2h --why "..."`. The owner has to agree; the normal limit applies until then. Carry on meanwhile.
- When the phone is unplugged mid-loan, `run` goes back in line by itself. Other commands fail with the reason; create a new loan.
- An app that was on the phone before the loan cannot be replaced or removed.
- Do not change accounts, the screen lock, Wi-Fi or developer options.

## Choose a phone

Any phone does unless the change needs something particular. Ask for what the change needs, not for a phone you know. Options for `run` and `loan create`:

| Option | Type | Meaning |
| :--- | :--- | :--- |
| `--phone` | string | Name or serial number |
| `--model` | string | Part of the model, such as `'Pixel 7'` |
| `--android` | string | Android version, such as `16` |
| `--min-sdk` | integer | Lowest API level |
| `--abi` | string, repeatable | Processor type, such as `arm64-v8a` |
| `--gpu` | string | Part of the graphics chip's name, such as `Mali` |
| `--feature` | string, repeatable | Such as `nfc` or `vulkan`; `phone list --features` shows them |

A request waits in line as long as it takes. When no phone in the fleet has what was asked for, it stops at once with status 3 and says what each phone lacks. Report that as "not tested on a real phone", and do not drop the requirement to get any phone.

## Sign in

`AGENT=1 android-fleet whoami` shows the server and name in use. When it says that this machine is not signed in:

1. Run `AGENT=1 android-fleet login <address>`. It prints a link and a code, and waits up to 15 minutes.
2. Give the user the link and the code, and ask them to approve it. Never approve it yourself.

A sandbox without a lasting home directory uses `ANDROID_FLEET_URL` and `ANDROID_FLEET_TOKEN` instead. The token is an access key that the user makes on the page. Never print it.

## Lend phones from a machine

Get the user's agreement first: it changes USB permissions as root on Linux and installs a background service.

```sh
AGENT=1 android-fleet host setup --server https://fleet.example.com --dry-run
AGENT=1 android-fleet host setup --server https://fleet.example.com
AGENT=1 android-fleet host check
```

The user approves the machine on the page. On each phone, the user turns off the screen lock, turns on USB debugging, plugs it in, and allows the computer with **Always allow from this computer**. Then add it with `phone add <serial> <name>`. For cloud agents, the phone must be on a Wi-Fi that cannot reach the home network, with the home Wi-Fi forgotten.

## Commands

| Command | Options and defaults |
| :--- | :--- |
| `run <apk> [-- command]` | The options above; `--test-apk` path; `--runner` class; `--option` `name=value`, repeatable; `--for` time, `10s`; `--phones` count or `all`, `1`; `--out` directory, a new temporary one; `--timeout` time, `20m`; `--limit` time; `--why` text; `--as` name; `--task` text |
| `loan create` | The options above; `--limit`; `--why`; `--as`; `--task`; `--no-wait` bool, `false`, returns the loan's ID before a phone is free |
| `loan list`, `loan inspect <loan>`, `loan rm <loan>` | |
| `loan extend <loan> <time>` | `--why` text, required |
| `loan install <loan> <apk>...`, `loan launch <loan> <package[/activity]>` | |
| `loan test <loan> <test package>` | `--runner`; `--option`, repeatable; `--timeout`, `20m` |
| `loan shell <loan> -- <command>` | `--timeout`, `20m`; ends with the command's own status |
| `loan screenshot <loan> <file>`, `loan logs <loan>` | |
| `loan push <loan> <from> <to>`, `loan pull <loan> <from> <to>` | |
| `phone list` | `--features` bool, `false` |
| `phone inspect <phone>`, `phone screenshot <phone> <file>` | |
| `phone add <serial> <name>`, `phone rename <phone> <name>`, `phone pause <phone>`, `phone resume <phone>`, `phone rm <phone>` | Only when the user asks |
| `host setup` | `--server` address; `--name` text; `--dry-run` bool, `false` |
| `host check`, `host run` | `host run` is what the background service runs |
| `server run` | `--data-dir`; `--public-url`; `--address`, `127.0.0.1`; `--api-port`, `7801`; `--page-port`, `7800` |
| `login [address]` | `--name` text; `--no-browser` bool, `false` |
| `logout` | `--local` bool, `false`: only forget the sign-in here; without it, every machine that shares the sign-in is signed out |
| `whoami` | |
| `skill`, `skill install <dir>`, `completion <shell>` | |

Times are written as `90s`, `20m` or `2h`.

| Status | Meaning |
| :--- | :--- |
| `0` | It worked |
| `1` | The app, its tests or the command failed; or this program did |
| `2` | Wrong use, not signed in, or a file or tool is missing |
| `3` | No phone was used: none fits, the request was refused, or the server could not be reached |

`run` prints `STOP:` instead of `FAIL:` when a phone was not tried to the end, so the app is not to blame.

| Variable | Meaning |
| :--- | :--- |
| `ANDROID_FLEET_URL`, `ANDROID_FLEET_TOKEN` | Server and access key to use instead of the sign-in |
| `ANDROID_FLEET_OWNER` | Name shown in the list of loans, like `--as` |
| `ANDROID_FLEET_CONFIG_DIR` | Where sign-ins are kept |
| `ANDROID_FLEET_ADB`, `ANDROID_FLEET_AAPT2` | Tools for a machine with phones |
| `ANDROID_FLEET_DATA_DIR`, `ANDROID_FLEET_PUBLIC_URL`, `ANDROID_FLEET_ADDRESS`, `ANDROID_FLEET_API_PORT`, `ANDROID_FLEET_PAGE_PORT` | Defaults for the options of `server run` |

## Contributing fixes

When `android-fleet` itself misbehaves, look for the problem in the [issues](https://github.com/alexgorbatchev/android-fleet-cli/issues), and open one or send a pull request with the smallest reproduction. Leave out tokens, server addresses, serial numbers and anything about the app under test.

---
title: Running it
description: Upgrade, back up and restore a self-hosted Armada, and take down a community or ban a user from your server.
---

These commands are for [armada-stack](/self-hosting/armada-stack/). In
[Podman](/self-hosting/armada-podman/), put `podman exec armada` in front of the
`armada` ones and leave out `sudo`. Backups and upgrades have their own steps
there.

## Upgrades

The server upgrades with the rest of the system, and keeps your config:

```sh
sudo apt update && sudo apt upgrade   # Debian, Ubuntu
sudo dnf upgrade                      # Fedora, RHEL
```

The web app updates by itself. To hold it at the version you have, set
`auto_update = false` under `[web]`.

## Backups

Everything is in `/var/lib/armada`: events, files, the certificate, and the keys
for push, moderation and the onion address. Stop the service so the database is
copied whole:

```sh
sudo systemctl stop armada
sudo tar -C /var/lib -czf armada-backup.tar.gz armada
sudo systemctl start armada
```

Copy the archive off the server, with `/etc/armada/armada.toml`. To restore,
install armada, stop it, unpack the archive over `/var/lib`, and start it.

## Taking a community down

You can't browse what your relay holds. If someone shows you the invite link of a
community you don't want to host, that link is enough to remove it:

```sh
sudo armada ban --dry-run 'https://armada.buzz/invite/naddr1…#…'
sudo armada ban 'https://armada.buzz/invite/naddr1…#…'
```

This deletes what the community published on your server, refuses anything more,
and stops the app you serve from opening it. It can't reach what was published
before the community last changed its keys. The community lives on at its other
relays.

Add `--members` to ban everyone in it from your server too. Try `--dry-run`
first, since it lists each person.

## Banning a user

```sh
sudo armada ban --dry-run --user npub1…
sudo armada ban --user npub1…
```

This deletes what they published and uploaded here and refuses anything more.

## Undoing a ban

```sh
sudo armada ban --list
sudo armada unban npub1…
```

`unban` also takes an invite link. What was deleted stays deleted.

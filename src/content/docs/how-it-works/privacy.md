---
title: What each server sees
description: What relays, media servers, voice servers and fellow members can learn about an Armada community, including the parts encryption does not hide.
---

Encryption hides what you say. It doesn't hide that something was sent. This
page covers both.

| Server | Can see | Can't see |
| --- | --- | --- |
| Relay | Your IP address, and the size and time of each event at an address | Messages, names, members, or which community an address belongs to |
| Media server | Your IP address, the key that uploaded a file, its size | What an encrypted file contains |
| Voice server | Your IP address, when a call happens and how many are in it | Audio, video, names, or which community it is |
| Web host | Your IP address, that you opened the app | Your key, or the invite after a link's `#` |

## What still leaks

- **Activity.** A channel's address stays the same until the community changes
  its key, so a relay can count that channel's traffic over time without knowing
  what the channel is.
- **IP addresses.** Every server you connect to sees yours. Use Tor or a VPN if
  that matters. An [armada-stack](/self-hosting/armada-stack/) server has an
  onion address built in.
- **Public profile data.** Your name, picture and follows are ordinary public
  Nostr events.
- **Images hosted elsewhere.** An image linked from another site is loaded from
  that site. **Settings › Privacy & safety** can send those through a proxy.

## What members can see

Members are inside the encryption. Anyone in a community can read its public
channels, see the member list, and copy what they read. Disappearing messages
limit what is left behind later, not what someone in the room can save.

## What a bridge changes

A [bridge](/self-hosting/discord-bridge/) copies messages out of the encrypted
community to a service that can read them. Someone who can manage the channel has
to approve it first.

The protocol's own [threat model](https://concordprotocol.org/learn/threat-model/)
goes into more depth.

---
title: Calls
description: How Armada sets up voice, video and screen sharing, which voice server a call uses, and what happens when members use different ones.
---

Any channel can hold a call. Audio and video are encrypted on your device with
keys only members can derive.

## Through a voice server

Most calls go through a [LiveKit](https://livekit.io) server, which forwards
packets it can't decrypt. A small **broker** in front of it hands out tickets.
You prove you hold the channel's key and get a ticket for one room. The broker
never learns which community the room belongs to.

## Which voice server is used

1. If the community lists voice servers, calls use those and nothing else.
2. Otherwise each member's app uses the one in **Settings › Voice**.

:::caution[Two servers means two calls]
Members on different voice servers can't hear each other. Armada shows who is
in the call elsewhere, but doesn't move you. If your members use different ones,
set the community's voice servers in its settings.
:::

## Peer to peer

When no voice server answers, or someone joins from an app that calls this way,
such as Vector, Armada links members to each other over
[iroh](https://iroh.computer). Traffic passes through iroh relays, which also
see only ciphertext. A community can list its own.

## Muting and removing

A voice server can't tell members apart, so it can't enforce a mute. Each
member's app does that, by not playing someone who isn't allowed to speak.
Removing someone from the community and changing its key also shuts them out of
its calls.

[CORD-07](https://concordprotocol.org/spec/cord-07/) is the full specification.

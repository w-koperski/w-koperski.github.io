---
title: "Why I run five servers for one person"
slug: a-five-node-coolify-cluster
cover: /blog/coolify-cluster.png
date: 2026-12-15
tags: [Coolify, Docker, ARM64, AMD64, Grafana]
summary: "I use Coolify to look after two big ARM64 machines and three little AMD64 ones. I’ve given the Java heap in OpenSearch twice as much memory as the entire server that holds my passwords."
description: "I use Coolify to look after two big ARM64 machines and three little AMD64 ones. I’ve given the Java heap in OpenSearch twice as much memory as the entire server that holds my passwords."
reading_time: "6 min"
---

If I put everything on one VPS, I can reboot my password manager, my personal finances and the thing that’s supposed to tell me the server is down in one go.

Convenient.

I work full time and go to university. I have very little money set aside for hosting and a fairly specific idea of what I’d like to do with my evening. Say I want to fiddle with a search engine. I’d quite like to be able to log in to things afterwards.

I couldn’t make much of a case for paying for managed Kubernetes either. Deciding where to put the search engine took very little arithmetic. A glance at the RAM column ruled out three of the five machines. Docker runs the applications in containers. Coolify gives me one panel where I can pick a server, deploy an application and check how it’s doing. That’ll do nicely.

## What did I spend it on?

That’s a question for Firefly III, my personal finance tracker. It has an importer for transactions, a MariaDB database to keep them in and a scheduled job for the bits that need doing regularly. Quite a lot of software to tell one person where his money went.

Vaultwarden is my password manager. Syncthing keeps selected folders on my devices in sync. If I change an editor setting on one computer, I’d like the other one to pick it up. The same goes for my notes and project folders. That’s the decidedly unglamorous end of what I mean by *production*. It’s also the bit I’d miss first.

Then there are two applications I could quite accurately describe as “the thing my question goes to”.

**OmniRoute** is my gateway for routing requests to AI models. If you’ve read [what it cost me to prototype a school website](/en/blog/cheap-agency-grade-web-dev/), you’ve seen its breakdown of how many tokens went to each provider. Alongside the gateway I run Redis, an in-memory data store, and Qdrant, a vector database for finding similar entries.

**Onyx** lets you ask questions about documents. Say you gave it this article and asked *how much space could I get back by cleaning up Docker images?* OpenSearch is the search engine in that setup. It finds the relevant passage so the language model has something to go on when it writes the answer. That’s the idea behind retrieval-augmented generation, or RAG.

The distinction matters here. There are two perfectly good numbers in that paragraph, **29.6 GB** and **2.4 GB**. I’d be delighted to get the first one back. The answer is the second.

## Where to put the thing that checks

The two ARM64 machines have four virtual CPUs and about 24 GB of RAM each. The three AMD64 machines have about 1 GB of RAM each. Here’s the seating plan.

<figure>
  <a href="/blog/coolify-cluster.svg"><img src="/blog/coolify-cluster.svg" width="720" height="624" alt="Five machines on ZeroTier. Coolify and Grafana run on node-arm-1. The main applications and Alloy run on node-arm-2. Vaultwarden and Uptime Kuma each have a separate AMD64 machine, leaving node-micro-3 for light applications."></a>
  <figcaption>Selected services on each machine. The two I’ve highlighted in yellow would fit quite comfortably on either of the big ones.</figcaption>
</figure>

Firefly III, OmniRoute and Onyx all live on `node-arm-2`. Onyx alone brings along OpenSearch, two servers to run models and MinIO to store files. Vaultwarden needs very little memory and keeps its data in a SQLite database. There was room for it.

It’s on `node-micro-1`.

The useful question was *what else do I want to stop working when I restart this machine?* I’m prepared to do without the AI gateway while I work on the server. I’m rather more likely than usual to want a password.

Uptime Kuma periodically checks whether services respond. Put it next to Onyx and it can tell me when Onyx goes down. Switch off the whole machine and I’ve arranged for a very quiet evening. So Kuma gets `node-micro-2` to itself. `node-micro-3` gets light applications.

![Uptime Kuma showing the checks running on the second AMD64 machine.](/blog/optional-coolify-uptime-kuma.webp)

There’s exactly one copy of the Coolify control panel. It lives on `node-arm-1`, along with Syncthing, my Grafana dashboards and the controller for the private network that joins the machines. Lose that server and I can’t deploy through Coolify to *any* of the five. The containers already running on the other four carry on. I find the distinction between “I can’t deploy anything” and “I can’t use anything” quite helpful here.

## What the asterisk buys me

Take `grafana.srv1.example.dev`. I’ve changed the names, but kept the numbering. Say the request comes in through Cloudflare Tunnel. `cloudflared` is the program at my end of the tunnel. It hands the request to Traefik, the reverse proxy. Traefik has the rather important job of working out which of the containers on that machine I meant by “Grafana”. It looks up the hostname in the routing rules on the Docker labels and forwards the request.

One of my favourite bits of that configuration is `exposedbydefault=false`. Starting a container on `node-arm-2` doesn’t, in itself, give it a public address. And for a service behind the tunnel I don’t need to open a port to the internet on the server for that application.

I have Traefik on five machines and active tunnels on three: both ARM machines and the one with Vaultwarden. There’s also a direct route to Traefik on port `443`.

ZeroTier gives the machines a private network for talking to one another and for administration. ZTNet is the web interface I use to manage it. Even Coolify’s own server is listed in the panel under its private ZeroTier address.

Now look at the two fields in Coolify. Wildcard domain, say `*.srv1.example.dev`. Certificate resolver, `letsencrypt`. I could have saved myself a paragraph here by stopping at the second field.

Here’s the line from the running Traefik configuration on `node-arm-2`:

`--certificatesresolvers.letsencrypt.acme.httpchallenge=true`

The wildcard settings run from `*.srv1.example.dev` to `*.srv4.example.dev`. The asterisk is in the **domain setting**. On the machine I checked, Traefik automatically gets a Let’s Encrypt certificate for each hostname using HTTP-01 and stores it in `acme.json`. There’s no DNS-01 challenge configured there for a wildcard certificate.

## I appear to have two Grafanas

The one on `node-arm-1` has a PostgreSQL database and a perfectly respectable entry in Coolify. The other one, `grafana-axiom`, is a container I started by hand on `node-arm-2`. It’s only available internally. I can account for the second Grafana considerably more easily than Coolify can.

If I want to know how full a disk is, I don’t even have to open Grafana. Coolify’s little monitoring agent, Sentinel, reports disk usage, CPU load and memory figures from all five machines. That’s where I got the RAM figures above.

For a graph of how things changed over time, I open Grafana. The similarly named Grafana Alloy has a different job. It collects data from `node-arm-2` and its containers and sends it over OTLP to Axiom. That’s where I keep three separate sets of data: logs of what happened, measurements of how much and how often, and traces that follow individual requests.

![Grafana dashboard for my self-hosted services.](/blog/optional-coolify-grafana.webp)

There’s a nice example of why I want more than one answer. Onyx was running when I checked. So was MinIO, one of its containers. MinIO was failing its health check, which gave the whole stack the wonderfully economical description `running:unhealthy`.

## The wrong column

If you’d asked me what would give me trouble mixing ARM64 and AMD64, I’d have gone looking for a Docker image built for the wrong processor. I didn’t find one among the images I was running. The OpenSearch heap alone is **2 GB**. I could have got exactly the right build for a little AMD64 machine and still been a whole machine short.

On the big machine I was looking at the wrong column too. `node-arm-2` had **135 GB of its 145 GB disk** in use. Docker cleanup runs daily with the threshold set at 80%. There were 29.6 GB of images. Of those, Docker reckoned it could give me back about 2.4 GB.

The directory for volume backups took up another 15 GB. Its last modification was about seven weeks before I looked. That tells me how much space the directory takes up. I’d still want to check how recent a copy of my finances I could actually restore. Syncthing can give me my editor settings on another computer. It can’t give me back the MariaDB database behind Firefly III.

So, having given all that thought to what I’d like to keep working while I fiddle with a search engine, I’ve put the database with all my expenses on the same nearly full disk as the search engine.

I did at least put the password somewhere else.

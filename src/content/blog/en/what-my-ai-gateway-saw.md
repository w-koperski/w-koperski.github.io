---
title: "What my AI gateway saw in 99,481 requests"
slug: what-my-ai-gateway-saw
date: 2026-12-16
tags: [AI, OmniRoute, caching, logs, embeddings]
description: "I wanted to know what two weeks of AI use would have cost me at list price. About $529, as it turns out. I also found 7,129 requests with the same typo. Mine."
draft: false
---

At 5:32 am Polish time on 11 December, my AI gateway sent 848,528 tokens to a model. Four seconds later, it got 54 back.

I’d love to quote the reply. The log tells me how long it was, but not what it said.

OmniRoute also handles requests from my automated jobs and the memory service my agents use. I took the fortnight from 2 to 15 December and grouped the requests by hour of the day. Even the quietest hour accounted for 3,336 requests over those two weeks. The busiest came to 5,023.

You’d struggle to work out when I go to bed from those logs. You could, however, reconstruct a line from my notebook.

## Where did the $529 come from?

I spend about 100 zł a month on subscriptions. In that fortnight, 1.98 billion tokens went in and 12 million came out. I was curious what I’d have paid by the million.

It matters which million. Each time an agent sends the same opening stretch of a conversation, the model can reuse work it’s already done. There’s a separate rate for reading that part from cache. In my case, **1.23 billion input tokens, or 62%, came from cache**.

For each model I priced fresh input, cache reads and output separately, using the rates per million tokens. The two biggest items were `gpt-6.3-astra` at $229.18 and `inkling-2-small` at $169.98. Across all models I got **about $529 for 14 days**.

What if I’d charged every input token at the fresh rate? That would have added another $2,288.

I’d quite like to claim I saved $2,288. My subscription payments would have come out of my account either way.

## Four attempts to share the load

Of the 83,524 requests that went to NVIDIA NIM, one connection in the pool took 56,919. That’s 68% of the traffic to NIM. I also counted 8,451 replies saying `429 Too Many Requests` on that connection.

I thought I’d give it a rest. I listed each connection as a separate step in my OmniRoute routing configuration, saved all thirteen steps and sent four test requests.

Same connection. Four times.

I’d picked `cache-optimized` myself. If the gateway reckons one connection already has the start of the conversation cached, it favours that connection. A little further into the documentation I found a description of what I’d built. With that preference, my thirteen steps could effectively collapse into one. I put the single step back and let the gateway pick the connection.

## How many times do you type ‘nvidia’?

While I had the error column open, I looked at the 7,350 replies marked `410 Gone`. All but 13 were for the same embedding model. Mnemosyne, my agents’ memory service, uses models like this to turn a piece of text into a list of numbers. That lets it find a relevant note even when I phrase the question differently.

My local profiles still pointed at a retired model, `nvidia/nvidia/nemotron-3-embed-1b`. On the other machine I’d already put in the name of its replacement. I had it in my notes.

Here’s the model my agents asked for **7,129 times**, getting a `404` each time:

`nvidia/nvidia/nvidia/nemotron-3.5-embed-8b`

Here’s the entry I found in the gateway’s own list at `/v1/models`:

`nvidia/nvidia/nemotron-3.5-embed-8b`

Full marks to the memory service for recall.

Another 90 requests came back with a `400`. My client sent the model name and some text. The model also wanted to know whether the text was a question (`input_type: query`) or something I might later want to search (`input_type: passage`).

My test request came back with a `200` and a vector with 4,096 dimensions. The old one had 2,048.

## Seven characters out, 11,346 memories to go

Every note in the old index still had 2,048 numbers attached to it. To compare those notes with new questions, I had to run 11,274 working memories and 72 episodic memories through the new model.

The first thing I got out of `mnemosyne reindex` was `AttributeError: 'NoneType' object has no attribute 'array'`.

The script started the system copy of Python, version 3.12. I’d pointed `PYTHONPATH` at packages for 3.14. NumPy failed to load, leaving `np = None`. I ran the copy of `mnemosyne` in the virtual environment instead. The largest database, with 4,253 entries, took 4.4 minutes to reindex.

I went back to that request at 5:32. Of the 848,528 input tokens, 846,592 came from cache. That left 1,936 fresh ones. At list price the whole exchange would have cost about three cents.

I’d happily pay the three cents now to read those 54 tokens.

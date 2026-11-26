---
title: 2026 年，工程师为何仍然被需要
description: 一位 CTO 对 AI 智能体时代工程师价值的反思：真正难以替代的不是知识，而是亲历经验塑造的问题定义、判断力、品味与直觉。
tags:
  - clippings
  - ai-agent
  - software-engineering
  - engineering-culture
source: https://x.com/shaharglazner/article/2119796029256032278
created: 2026-11-13
author: shaharglazner
---

## 2026 年，工程师为何仍然被需要

> **原文**：[On Being an Engineer in 2026](https://x.com/shaharglazner/article/2119796029256032278) | 作者：shaharglazner | 日期：2026-11-09

## 📝 摘要

作者从编码、写作、调试乃至高层思考逐步交给智能体的亲历变化写起，提出一个反直觉判断：模型和 harness 越趋同，优秀工程师与普通工程师的差距反而可能继续扩大。文章用归谬法（反证法）说明，人类仍然提供问题定义、复杂度判断、长期后果意识和难以言说的直觉。作者借“涌现”和“隐性知识”解释这些能力，并把它们归结为亲身经历塑造的品味与判断。模型可以学会我们写下的一切，却暂时没有经历那些让我们形成偏好的生活片段。可结合 [[vibe-engineering]] 与 [[anatomy-of-coding-agent-harness]] 阅读。

## 📋 术语表

| 英文                                          | 中文             | 说明                                                       |
| --------------------------------------------- | ---------------- | ---------------------------------------------------------- |
| agent                                         | 智能体           | 能自主执行任务的 AI 程序                                   |
| agent harness                                 | 智能体编排框架   | 管理模型、工具、提示词和上下文的编排层                     |
| agency                                        | 能动性           | 自主设定方向、作出选择并采取行动的能力                     |
| AI slop                                       | AI 垃圾内容      | 缺乏真实意图与判断、带有明显机器生成痕迹的内容             |
| consciousness                                 | 意识             | 个体形成主观体验与自我认知的现象                           |
| emergence                                     | 涌现             | 多个简单部分交互后产生单个部分不具备的新属性               |
| intuition                                     | 直觉             | 无法完整言明、却能快速判断对错的隐性认知                   |
| reductio ad absurdum / proof by contradiction | 归谬法（反证法） | 先假设结论不成立，再推出矛盾或荒谬结果以否定假设的论证方法 |
| tacit knowledge                               | 隐性知识         | 个体知道却难以清楚表达和编码的知识                         |
| taste                                         | 品味             | 对质量、风格与方向形成稳定偏好的判断能力                   |

---

## 正文（双语对照）

### 我们仍然被需要吗？

We all feel it. Every other week, we lose or delegate another part of our work to agents. It started with giving up on writing code. Then it expanded to pretty much any writing - Slack messages, documents, emails. Since around Opus 4.6, debugging, once an art and something that made us proud, became clicking on the recommended option in Cursor. And with better harnesses, even architecture and high-level thinking started moving to agents.

我们都感受到了。每隔一周，我们就会把工作中的又一部分交给智能体，或者干脆不再自己做。起初是放弃写代码，后来扩大到几乎所有写作：Slack 消息、文档、邮件。大约从 Opus 4.6 开始，调试这门曾让我们引以为傲的手艺，变成了在 Cursor 里点击推荐选项。随着智能体编排框架越来越好用，连架构和高层思考也开始交给智能体。

My day-to-day now mostly consists of making sure my agents aren't blocking other people's agents (which is another topic worth writing about).

我现在的日常，主要是确保我的智能体不会阻塞别人的智能体（这值得另写一篇）。

This naturally leads us to think that this is it. We, engineers, are doomed.

这自然会让我们觉得：就这样了，我们工程师完了。

But before you start thinking, again, about which jobs are "AI-protected", let's take a step back.

但在你再次开始思考哪些工作是“受 AI 保护的”之前，先退一步想想。

We still have some _real_ leverage over agents, and let me try to prove it using my favorite mathematical trick - [reductio ad absurdum](https://en.wikipedia.org/wiki/Reductio_ad_absurdum), aka "proof by contradiction".

我们仍然对智能体拥有一些*真正的*优势，让我用自己最喜欢的数学技巧来证明这一点：[归谬法](https://en.wikipedia.org/wiki/Reductio_ad_absurdum)，也就是“反证法”。

1. Assume we have no real leverage over agents. The agents are doing all the thinking, and we're just getting in their way.

   假设我们对智能体没有任何真正的优势。所有思考都由智能体完成，我们只是在妨碍它们。

2. We all have access to roughly the same models and harnesses.

   每个人都能用到大致相同的模型和智能体编排框架。

3. So, if the human doesn't matter, the difference between engineers' output should shrink dramatically.

   那么，如果人并不重要，工程师之间的产出差距应该会急剧缩小。

4. But that's not what we're seeing. Great engineers are still producing much better results than average engineers. If anything, 10x engineers have become 100x engineers. And the average engineer is still average.

   但我们看到的并非如此。优秀工程师的产出仍然远高于普通工程师。真要说的话，10 倍效能工程师已经变成了 100 倍效能工程师，而普通工程师依然普通。

5. Therefore, there's still something the human brings to the table.

   因此，人仍然给局面带来了某些东西。

But there's a problem with proof by contradiction - it shows if an assumption is wrong, but it doesn't tell you why.

但归谬法（反证法）有一个问题：它能证明某个假设是错的，却不会告诉你原因。

### 那它究竟是什么？

Now that we've established that humans still have some leverage, let's try to understand what it actually is.

既然我们已经确认，人类仍然拥有一些优势，那就试着弄清楚它到底是什么。

Let's reverse-engineer it from a few observations:

让我们从几个观察出发，对它做逆向拆解：

1. (Sometimes) agents get lost when the problem isn't defined well enough. I tend to keep asking questions until I feel we're solving the actual problem.

   （有时）当问题定义得不够清楚时，智能体会迷路。我倾向于不断追问，直到感觉我们解决的是真正的问题。

2. (Sometimes) agents overcomplicate simple things or oversimplify complex ones. I have some intuition about which problems are hard and which ones can be kept simple.

   （有时）智能体会把简单问题复杂化，或把复杂问题过度简化。我对哪些问题真的困难、哪些可以保持简单，有一些直觉。

3. (Sometimes) agents can solve a problem without having to live with the solution. I have to think about whether it'll still make sense two years from now.

   （有时）智能体可以解决一个问题，却不必承担方案落地后的后果。我必须思考，这个方案两年后是否仍然合理。

4. Some things I can't put my finger on. I know something is wrong, but can't really explain why (what we call "intuition").

   有些东西我说不清。我知道哪里不对，却无法真正解释为什么（我们称之为“直觉”）。

A cool example of that last point is our allergy to AI slop. We all know that feeling when we read less than a single sentence and immediately _know_ that an AI wrote it, so we just stop reading. We don't necessarily know why, but something feels off.

最后一个观察有个很好的例子，就是我们对于 AI 垃圾内容的天然排斥。我们都有过这种感觉：读了不到一句话，就立刻*知道*这是 AI 写的，于是直接停止阅读。我们未必知道原因，但就是觉得哪里不对劲。

We've even developed a whole language around it - slop, slop canon, slop grande, and an entire meme culture. We've developed a collective taste for what feels like slop without ever explicitly defining what that means.

我们甚至围绕它发展出一整套语言：slop、slop canon、slop grande，以及整套梗文化。对于什么感觉像 AI 垃圾内容，我们形成了集体品味，却从未明确定义它到底是什么。

Anyway, going back to the observations list - you could argue, of course, that all of this is temporary. With Opus n+1, we're done.

总之，回到那份观察清单：你当然可以说，这一切都是暂时的。等 Opus n+1 出来，我们就完了。

That might be true. But I've been hearing this for three years now, and somehow we are still here. So maybe in order to predict when we'll become obsolete we need to understand why we haven't become obsolete yet.

这也许是真的。但这话我已经听了三年，而我们不知怎么仍然在这里。所以，要预测我们何时会被淘汰，也许需要先理解我们为什么至今还没有被淘汰。

And for that, let's use one of the oldest questions in philosophy.

为此，让我们借用哲学中最古老的问题之一。

### 关于人类意识

For centuries, philosophers have tried to answer a seemingly simple question - what is consciousness? What makes us, us?

几个世纪以来，哲学家一直试图回答一个看似简单的问题：什么是意识？是什么让我们成为“我们”？

We've studied the brain, its cells, neurons, even our DNA. Yet we still can't fully explain how consciousness emerges from all these individual parts.

我们研究过大脑、细胞、神经元，甚至 DNA。可直到今天，我们仍然无法完全解释，意识如何从这些独立部分中涌现出来。

While reading about this topic, I came across two concepts that clicked for me. Together, they seemed to explain what I was looking for:

在阅读这个话题时，我遇到两个让我豁然开朗的概念。它们合在一起，似乎解释了我一直在寻找的东西：

1. [Emergence](https://en.wikipedia.org/wiki/Emergence) - the idea that something can arise from the interactions of many smaller parts, even though none of those parts has that property on its own.

   [涌现](https://en.wikipedia.org/wiki/Emergence)：许多更小部分相互作用后，产生了任何单个部分都不具备的新属性。

2. [Tacit Knowledge](https://en.wikipedia.org/wiki/Tacit_knowledge) - an idea by the philosopher Michael Polanyi that "we can know more than we can tell" - things we know but can't easily explain.

   [隐性知识](https://en.wikipedia.org/wiki/Tacit_knowledge)：哲学家 Michael Polanyi 提出的观点，“我们知道的，多于我们能说出来的”，也就是那些我们知道却难以解释的东西。

I'm not suggesting that consciousness explains why we're better at some things than agents (or even that agents won't have consciousness), but it made me think about how much of who we are comes from things we can't easily describe.

我不是在暗示，意识能解释我们为什么在某些事情上比智能体更强，也不是说智能体不会拥有意识。但它让我思考：我们之所以成为现在的自己，有多少来自那些难以描述的东西。

Much of that comes from experience. A random conversation, something that happened years ago, a thought during a morning run. None of them matters much on its own, but together they shape who we are.

其中很大一部分来自经历。一次随机的谈话，多年前发生过的一件事，晨跑时冒出的一个念头。单独看，它们都没那么重要；合在一起，却塑造了我们是谁。

### 我们（大概率）仍然会被需要

Models already outsmart us in many ways. They have [agency](https://x.com/karpathy/status/1894099637218545984) and they're [developing taste](https://www.anthropic.com/institute/recursive-self-improvement) - at least the kind of taste you can learn from reading everything we've ever written. Both will keep improving. Maybe Opus n+1 will close the gap even further.

模型已经在很多方面比我们更聪明。它们具备[能动性](https://x.com/karpathy/status/1894099637218545984)，也在[培养品味](https://www.anthropic.com/institute/recursive-self-improvement)，至少是那种能从我们写下的全部内容中学到的品味。两者都会继续提升。也许 Opus n+1 会让差距进一步缩小。

But I think there's a difference between knowing everything about something and actually experiencing it.

但我认为，知道一件事的全部信息，和真正经历过它，是两回事。

We're still the ones having random conversations, making mistakes, developing opinions, having fears and desires. All those things shape who we are, and in turn, how we approach problems and what we build.

仍然是我们在进行随机的对话、犯错、形成观点、怀有恐惧和欲望。所有这些塑造了我们是谁，也反过来决定我们如何面对问题、构建什么。

I keep asking questions because I've built a solution to the wrong problem before. I have a feeling about what problems are genuinely hard because I've been outsmarted by the ones that looked easy. I care about the next two years because I solved problems two years ago and I learned what works and what doesn't. And that thing I can't put my finger on - the thing that makes us allergic to slop - is an experience I never consciously stored.

我不断提问，因为我曾经为错误的问题造出过解决方案。我对哪些问题真的困难有感觉，因为那些看似简单的问题曾让我败下阵来。我在意接下来两年，因为我两年前解决过问题，才知道什么方法有效、什么无效。而我说不清、却真实存在的那种判断力，那种让我们对 AI 垃圾内容产生排斥的东西，是一种从未被我有意识存储的经历。

Even caring about not blocking other people's agents is, ten layers down, about being afraid of getting fired and wanting to be excellent at what I do - 2026's mix of impostor syndrome and pride in the craft.

甚至，在意不要阻塞别人的智能体，往深了追十层，也关乎害怕被解雇，以及想把手上的事做到出色。这是 2026 年特有的冒名顶替综合征与手艺自豪感的混合体。

Maybe one day agents will have their own experiences, too. Maybe they'll develop intuitions they can't quite explain, just like we do.

也许有一天，智能体也会拥有自己的经历。也许它们会发展出自己难以解释的直觉，就像我们一样。

But until then, our leverage isn't just in what we know, but in everything we've experienced that made us who we are.

但在那之前，我们的优势不只在知道什么，也在造就我们的全部经历里。

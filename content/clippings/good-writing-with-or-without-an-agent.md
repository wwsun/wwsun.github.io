---
title: 好的写作：有没有智能体都一样
date: 2026-12-08
tags:
  - clippings
  - writing
  - ai
description: Addy Osmani 讨论 AI 智能体在写作中的正确位置，并给出 Useful、Clear、Yours 三层写作标准与具体编辑方法
source: https://x.com/addyosmani/article/2130198795678015606
author: Addy Osmani
---

## 好的写作：有没有智能体都一样

> **原文**：[Good writing, with or without an agent](https://x.com/addyosmani/article/2130198795678015606) | 作者：Addy Osmani | 日期：2026-12-08

## 📝 摘要

Addy Osmani 认为，AI 可以帮助构思、列提纲、对抗式审稿和表层改写，却无法替你提供独特经历、判断与观点。好文章必须有用、清楚，并真正属于作者本人。为此，他给出了一套可执行的编辑标准：面向一个具体的人写作，提出能被反驳的主张，删掉可以复制到任何同题文章里的空话。若确实让智能体代写整稿，可以用 Pangram 检查机器痕迹，但最终目标仍是把更多真实的自己写回文章；也可对照 [[software-engineering-in-the-age-of-ai]] 中对写作与思考关系的讨论。

## 📋 术语表

| 英文               | 中文                    | 说明                                                   |
| ------------------ | ----------------------- | ------------------------------------------------------ |
| agent              | 智能体                  | 能自主执行任务的 AI 程序                               |
| AI slop            | AI 垃圾内容             | 缺乏真实意图与判断、带有明显机器生成痕迹的内容         |
| adversarial editor | 对抗式编辑              | 让模型专门寻找草稿弱点、反驳观点，而不是直接代写       |
| ASD-STE100         | ASD-STE100 简化技术英语 | 面向技术文档的受控自然语言写作标准                     |
| fluff              | 空话                    | 看似通顺、可复制到任何同题文章，却不提供独特信息的内容 |
| hedging            | 模糊限定                | 用 probably、I think 等表达降低断言强度的写法          |
| Pangram            | Pangram                 | 用于判断文本更接近人类写作还是 AI 生成风格的检测工具   |
| voice dictation    | 语音口述                | 先通过口头表达形成草稿，以保留个人语气和表达习惯       |

---

## 正文（双语对照）

Good writing is something only you can write: your perspective, your experiences, your passion for something. If you don't have these, no amount of polish from agents will save it.

好文章只能由你来写：你的视角、你的经历，以及你对某件事的热忱。缺少这些，智能体再怎么打磨也救不回来。

Writing is fundamentally a human endeavor.

归根结底，写作是一项人类活动。

We can use tools and AI agents to help, but the important parts are always yours. When I started using agents for my own writing, I leaned on them heavily for ideation and outlining. Then I used them as an adversarial editor, to tell me where a draft could improve, and as a technical reviewer. Later, when the models got better, I tried them for full generation. It was okay. But unless you have something unique to actually say, agents won't help:

我们可以借助工具和 AI 智能体，但重要的部分始终来自你。刚开始用智能体辅助写作时，我主要靠它们做构思和列提纲。后来，我把它们当作对抗式编辑，让它们指出草稿哪里还能改进；也会让它们做技术审稿。模型更强之后，我尝试过让它们完整生成整篇文稿。结果还行。但除非你确实有独特的东西可说，否则智能体帮不上忙：

If you had an empty afternoon, you could ask Claude to write an essay on what makes good writing, and you would get a clean, grammatically correct response. Someone else who asks the same question would get much the same response. If all you contribute is the prompt, your content is no different than anyone else's. A compelling article is something only you can write.

如果你空出一个下午，让 Claude 写一篇讨论“好写作是什么”的文章，它会给你一份干净、语法完全正确的回答。另一个人提出同样的问题，得到的回答也会差不多。如果你贡献的全部只是一个提示词，那么你的内容就和别人没什么区别。真正有吸引力的文章，只能由你自己写出来。

I think full generation in a way that really feels human is still a way off. The models keep improving and so does their writing (as you've seen with Opus 5.5 and friends), but you still see AI patterns in it today. That doesn't mean it hasn't gotten significantly better. It has. But a human reader can still pick up certain words or sentence constructions that don't quite land the way they ought to.

我认为，要让完整代写真正读起来像一个真人写的，距离现在还很远。模型在进步，写作能力也在提升，正如你在 Opus 5.5 等模型上看到的那样；但今天仍能看出 AI 留下的模式。这不代表它没有显著变好，它确实变好了。不过，人类读者仍能抓住某些词或句式，它们就是没有达到应有的效果。

This year I've also spent a lot of my time trying to get agents to write better (whether it's with models/skills/context/prompts), and what surprised me is that the mechanical part of writing is the easiest.

今年，我也花了很多时间研究如何让智能体写得更好，包括调整模型、技能、上下文和提示词。让我意外的是，写作中最机械的部分反而最容易解决。

I can tell a model to "make a draft less formal", "rewrite it for someone who's a deeper expert", or "write in ASD-STE100 (Simplified Technical English)" and I'll have a decent version in a minute. The hard part is the stuff a model can't do: capture what your personal experience was, the numbers you measured, the things you messed up, the beliefs you're willing to defend in public. Without that, your sentences are well written but meaningless.

我可以让模型“把草稿改得不那么正式”“改写给一位更资深的专家看”，或者“用 ASD-STE100 简化技术英语重写”，一分钟内就能得到一版还不错的稿子。难的是模型做不到的部分：记录你的亲身经历、你测出的数字、你搞砸过的事情，以及你愿意公开捍卫的信念。没有这些，句子写得再好也没有意义。

I still use AI as a collaborator constantly. It helps me figure out what my perspective is, gather and synthesize research, refine a broad topic into something I can argue, and get started so I'm not looking at a blank page. But at the end of the day, you still need a human to shape the final clay.

我仍然会频繁把 AI 当作合作者。它能帮我厘清自己的观点、收集并综合研究资料、把宽泛的主题收敛成可以论证的问题，还能把我推过空白页面这一关，让我先开始写。但到了最后，仍需要由人来塑造这团最终的黏土。

AI can't tell you who you're writing for, what you think, or why people should read your article. In the end, I think good writing is useful, clear, and yours, and only the last of those is out of reach for a model.

AI 无法告诉你，你是在为谁写作、你自己怎么想，以及读者为什么要读你的文章。最后，我认为好文章应该有用、清楚，并属于你本人。这三者之中，只有最后一项是模型无法替你完成的。

## 有用

Write for one person you can picture. A piece written by you, to a specific audience: a specific set of people, at a specific point in their lives, in a specific set of roles.

为一个你能具体想象出来的人写作。这篇文章由你写给一群具体的人：他们处于人生中的某个具体阶段，承担着某些具体角色。

It might be the engineer who's been writing software for three years and now wonders if they're keeping up well enough with AI. It might be you, back when you thought that you'd never write well enough for others to take your words seriously.

这个人可能是一位已经写了三年软件、如今怀疑自己是否跟得上 AI 的工程师。也可能是当年的你：那时你还以为自己永远写不好，不会有人认真对待你的文字。

This is not hypothetical: you are, right now, writing. So you're making decisions. What's the best way to explain this stuff? What words should I use? Where should I start? Does this joke land? All these decisions get softer when you write to everyone. You end up helping someone at one end of the bell curve who needs clarity while frustrating someone at the other end who knows all that stuff already and is missing something subtler.

这不是假设：你现在就在写作，因此你必须做选择。怎样解释最清楚？该用哪些词？从哪里开始？这个玩笑有效吗？当你试图写给所有人看时，这些判断都会变得模糊。最后，你可能帮到了钟形曲线一端需要基础解释的人，却让另一端早已掌握这些内容、正等着更细微洞见的人感到沮丧。

Writing with deliberate direction helps you, and it helps your reader, see which part you need to land on.

带着明确方向写作，会同时帮助你和读者看清：这篇文章真正需要把哪一部分讲透。

Once you know who they are, work out what they bring. The reader has something in their head as they sit down to read. Some of it's correct, some of it's stale and needs replacing, and some of it's a misconception that you're writing to correct.

一旦知道读者是谁，就要判断他们带着什么来读。读者坐下阅读时，脑中已经有一套认知。其中一部分正确，一部分已经过时需要替换，还有一部分是你正想纠正的误解。

You're always answering two questions: what context does the reader already have, and, crucially, what context do they need?

你始终要回答两个问题：读者已经具备什么上下文，以及更关键的是，他们还需要什么上下文？

The piece lives in the gap between those. This is the main place writers of technical material fail in a first draft. They go straight from the question they want to answer to the answer they want to give, completely skipping what the reader actually knows already.

文章就活在两者之间的缺口里。技术作者写初稿时，最常失败的地方就在这里。他们从自己想回答的问题直接跳到想给出的答案，完全跳过读者实际已经知道什么。

Your piece should center on a single thing, stated in a sentence, ideally somewhere close to the beginning.

一篇文章应该只围绕一个核心，并用一句话说清楚，最好放在文章开头附近。

(Even now you may feel an internal twitch that says "I should start with the bigger picture before getting down to specifics." Stick with it anyway.) And state it in a way someone could reasonably argue with. That's the difference between a subject and a claim. A subject lets you talk about everything you know, and you slowly drift. A claim makes you persuade.

（即使此刻，你内心可能仍有个声音说：“我应该先讲大图景，再进入具体细节。”先别管它。）而且，这句话要表达得让其他人有理由反驳。这就是主题和主张的区别。主题允许你把自己知道的一切都讲出来，文章会慢慢失去焦点；主张则迫使你说服别人。

> "Every successful piece of nonfiction should leave the reader with one provocative thought that he or she didn't have before. Not two thoughts, or five, just one." — William Zinsser, _On Writing Well_

> “每一篇成功的非虚构作品，都应该给读者留下一个此前没有的、能激发思考的观点。不是一个以上，也不是五个，而是一个。” —— William Zinsser，《On Writing Well》

The claim should be one only you could make. I have a rubric for checking my paragraphs. Ask yourself: "could I copy and paste this paragraph into someone else's article about the same topic?" If the answer is yes, no matter how well written, it's fluff. Trim it down to the unique, original, worth-reading parts: your measurement, your anecdote, your counterargument, your change of mind.

这个主张应该只有你才提得出来。我有一套检查段落的评定标准，会问自己：“我能不能把这一段原样复制到别人写的同题文章里？”如果答案是能，那么无论写得多好，它都是空话。删到只剩真正独特、原创、值得读的部分：你的测量、你的轶事、你的反驳，以及你改变过的想法。

If your entire draft is fluff, you have a content problem, not a writing problem. Every sentence needs to earn its place.

如果整篇草稿都是空话，那问题出在内容，不在写作。每一句都必须证明自己值得留下。

Most of the time, fluff isn't a matter of too little content; it's a matter of the writer deciding the piece needs to be longer than the core insight, or the writer imitating some formula they've seen (think intro paragraphs that aren't intros, concluding paragraphs that don't conclude). Trim the fluff; you're better off writing a short, great piece than a long, boring one.

大多数时候，空话不是因为内容太少，而是因为作者认定文章必须比核心洞见更长，或者是在模仿自己见过的某种公式，比如并不承担引言作用的引言段、根本不收束文章的结尾段。删掉空话。写一篇短而精彩的文章，远好过写一篇长而无聊的文章。

## 清楚

Be specific. You might be wrong, but you can't be unverifiable.

写具体。你可能判断错，但内容不能无从核实。

> "Prefer the specific to the general, the definite to the vague, the concrete to the abstract." — Strunk & White, _The Elements of Style_

> “宁选具体而非笼统，宁选确定而非含糊，宁选具象而非抽象。” —— Strunk & White，《The Elements of Style》

Don't lean on "studies show" or "experts agree" either. When you do this, you make the reader trust a source they can't really see. You should either be specific and cite a source or tell your reader it's what you think personally. Similarly, you should be specific when you're referring to humans in situations. For example, "the release slipped" is something that happened. "I slipped the release because I underestimated how much time the migration would take" is a person with reasons and accountability.

也不要依赖“研究表明”或“专家一致认为”。这样做等于要求读者信任一个他们根本看不见的来源。你要么写出具体来源并引用，要么直接告诉读者这是你的个人判断。同样，当你在描述事件中的人时，也要具体。例如，“发布延期了”只是描述发生了什么；而“我让发布延期了，因为我低估了迁移需要的时间”呈现了一个有理由、也必须承担责任的人。

If there's no specific person who can be identified, use the word "you." It makes you engage the reader directly.

如果找不到具体的人，就用“你”来称呼。它会让你直接与读者建立联系。

Use the plain word, and break the long sentence.

用朴素的词，并拆开长句。

Short words and single-idea sentences read more easily than long words and sentences that express more than one idea. A simple style is the result of thorough thinking. Ornate prose often indicates that the writer still doesn't have a clear picture of what they are trying to say.

短词和只表达一个意思的句子，比长词和同时塞入多个意思的句子更容易读。简单的文风来自充分的思考。辞藻华丽的文章常常说明，作者自己还没看清究竟想说什么。

> "Never use a long word where a short one will do." — George Orwell, _Politics and the English Language_

> “能用短词的地方，绝不用长词。” —— George Orwell，《Politics and the English Language》

Don't use fancy metaphor either. "The connective tissue of the system." "A load-bearing assumption." These are convoluted ways of saying something that can be said simply. "Crucial," "pivotal," and "transformative" are close to useless. They say "this thing is important" rather than saying what happens. Let the reader decide how important it is.

也不要使用花哨的比喻。“系统的结缔组织”“承重假设”，这些都只是把本来能简单说清的事情绕复杂了。“Crucial”“pivotal”“transformative”几乎没有信息量。它们只是说“这件事很重要”，却没有说实际会发生什么。重要性应该由读者自己判断。

When editing, flag every passage that you suspect might be superfluous. Then consider whether the piece still works without it.

编辑时，把每一段你怀疑可能多余的内容标出来，再判断删掉之后文章是否仍然成立。

If it does, remove it. Hedges are okay, but use them sparingly. Eliminating every "probably" and "I think" makes writing read as though it was written by no one. Some hedging is a sign the writer is uneasy about a claim; eliminate it. If the writer is genuinely unsure, leave it in.

如果删掉也成立，就删。模糊限定可以用，但要克制。把每一个“probably”和“I think”都删掉，文章会显得不像任何具体的人写的。有些模糊限定说明作者对自己的主张并不踏实，那应当删掉；但如果作者真的不确定，就保留。

Watch out for two incomplete sentences sitting next to each other. e.g. "The benchmark is saturated. The model still fails in production."

要小心两个都不完整的句子紧挨在一起，例如：“The benchmark is saturated. The model still fails in production.”

On a fast scan, it reads as an argument. But what is it arguing? What causes what? It's impossible to tell. Try to wedge a word between them: "because," "although," "so." If it doesn't work without you making up the relationship, there isn't a relationship. In this case "although" works. Put it in and you've got something somebody could go and test: the benchmark isn't tracking what ships anymore.

快速扫一眼，这像是在论证。但它到底在论证什么？谁导致谁？根本看不出来。试着在两个句子之间塞入一个词：“because”“although”或“so”。如果必须由你凭空补出关系，这句话才能成立，那就说明原本根本没有关系。在这个例子里，“although”是成立的。放进去之后，你就得到了一个别人可以去验证的判断：这个 benchmark 已经不再衡量真正交付到生产中的能力。

You'll see the same fake reasoning in other kinds of AI-written text and are probably used to "It's not X, it's Y", lists of three and overly generic claims. These end up having the look of an argument you're not actually making and happens to be one of the first things that can catch a reader's eye when reading something an agent wrote, but a human didn't take time to even edit.

在其他 AI 写出的文本里，你也会看到同样的伪推理，以及“不是 X，而是 Y”、三项并列和过度笼统的论断。这些东西看起来像在论证，作者实际上却没有提出真正的论证。读者阅读智能体生成、而人连编辑时间都没花的文本时，这往往也是最先被察觉的迹象之一。

## 属于你

People want to read opinions, especially well informed ones. Take a stance.

人们想读观点，尤其是建立在充分信息上的观点。明确站队。

How do you really feel about topics? If you play both sides your audience is going to see through that and shy away. So tell them what your position is. It's okay to point out any bias you have as well as any doubts or unresolved questions you have. You can then look for the best counter-argument or cede the point.

你对这些主题到底怎么看？如果你试图两边都不得罪，读者会看穿，然后退开。所以，直接告诉他们你的立场。指出自己的偏见没有问题，表达疑问和尚未解决的问题也没有问题。做完这些之后，你可以继续寻找最好的反方论证，或者在对方更有道理时让步。

Write like you speak. Read your writing aloud. If you wouldn't say it to your peer over lunch, don't write it.

像说话一样写作。把文章大声读出来。如果一句话你不会在午餐时对同事说，就不要写进去。

That's why it's okay to use contractions, "but" at the beginning of a sentence, first person: writing is a two-person transaction. Hiding one of the people throws away half the potential.

正因如此，使用缩略形式、把“but”放在句首、使用第一人称都没有问题：写作是两个人之间的交流。把其中一个人藏起来，就等于丢掉了一半可能性。

> "Never say anything in writing that you wouldn't comfortably say in conversation." — William Zinsser, _On Writing Well_

> “不要在书面表达里写下任何你不会自在地说出口的话。” —— William Zinsser，《On Writing Well》

Don't perform, either. No affectation of false erudition, false humility, roughness, or studiedness.

也不要表演。不要假装博学、假装谦逊，也不要刻意装粗粝或故作老练。

## 写出来

Use the first sentence to invite the second. Effective openings are often a startling fact, a scene-setting description, a number, a provocative claim, or a leading question. A definition of the topic or an explanation of your intent will not work.

用第一句话引出第二句话。有效的开头常常是一个惊人的事实、一段场景描写、一个数字、一个带有挑衅性的主张，或者一个引导性问题。对主题下定义，或者解释自己的写作意图，通常都不会奏效。

From there, each paragraph must justify the next. It should be the answer to the previous question or the setup for the next. To check, cover your writing and see if you can predict the next step. If all your structure is driven by your headings, you've written a list, not an essay.

从这里开始，每一段都必须为下一段提供理由。它应该是在回答上一段提出的问题，或者为下一段做铺垫。检查时，把后面的内容遮住，看看自己能否预测下一步。如果你的结构完全由小标题驱动，那你写的是一份清单，不是一篇文章。

End when the thought is complete. Often bad endings are because the author is returning to summarize a laundry list of things to avoid, be wary of, or be aware of. Other times, it's because the writer is looking for a clever, quotable last line. Good endings often have the author returning to a concrete point from the article, pointing out what remains relevant, and stopping. It might feel abrupt and incomplete, but that's better than vague, corny optimism.

想法讲完就结束。糟糕的结尾，常常是因为作者又回头罗列一长串要避免、要警惕、要注意的事项；另一种情况是，作者想找一句聪明、方便引用的收尾金句。好的结尾往往会回到文章中的一个具体观点，指出它此刻为什么仍然重要，然后停笔。它可能显得突然、不完整，但总好过含糊而俗套的乐观展望。

Rewriting is reorganizing, not smoothing. Rewriting is moving the third paragraph to the first, deleting the most prideful part of your first draft, and finding the real sentence that's buried in your written one. Smoothing, editing a rough, real sentence into a boring one and polishing away the interesting part of your draft, is not rewriting. Don't just chop, though. Writing that's only been pared down is correct but cold. After you cut, put back the life, the quip, or the picture you might have trimmed.

重写是重新组织，不是把文字磨平。重写是把第三段移到第一段，删掉初稿里最自负的部分，并找出那句被埋在你已经写下的文字里的真正句子。把一句粗糙但真实的话改成一句无聊的话，再把草稿里有趣的部分磨掉，这不算重写。但也不要只做删减。只被削薄的文字也许正确，却很冰冷。删完之后，要把原本可能剪掉的生命力、俏皮话或画面重新放回去。

> "Rewriting is the essence of writing well: it's where the game is won or lost." — William Zinsser, _On Writing Well_

> “重写是写好文章的本质：成败就在这里决定。” —— William Zinsser，《On Writing Well》

Read your writing aloud before you post it. My ear catches what my eye skips over: a plodding paragraph, an out-of-breath clause, three sentences in a row that all have the same sentence structure. If you stumble on reading it, the sentence is wrong.

发布前把文章大声读一遍。耳朵能抓住眼睛会跳过的东西：拖沓的段落、让人喘不过气的从句、连续三句相同的句式。如果读的时候会卡住，那这句话就有问题。

## 把内容写出来

There's more than one way to get from what you think to a finished draft, and asking an agent to write it is only one of them. Once you know what you want to say, it's often better to just write it yourself. You'll spend less time than you would asking a model for a draft and then pulling the AI patterns back out of it.

从脑中想法走到完整草稿，路径不止一条，让智能体替你写只是其中一种。一旦你知道自己想说什么，直接自己写往往更好。这样做，会比先向模型要一版草稿、再把其中的 AI 痕迹一点点拔出来更省时间。

I'm also a really big fan of voice dictation. Talking out loud through a piece is a great way to preserve your own voice and style. I've used this approach on a number of articles. I clean it up afterward, and sometimes I'll have an agent help with that part.

我也非常喜欢语音口述。把一个选题从头到尾讲出来，是保留自己语气和风格的好办法。我已经用这种方法写过不少文章。之后我会清理口述稿，有时也会让智能体帮忙处理这一部分。

If you do have an agent write a full draft, or the whole thing end to end, I think you'd probably want to spend some time with Pangram.

如果你确实让智能体写了完整初稿，甚至从头到尾全部代写，我认为你大概应该花点时间试试 Pangram。

I kind of love and hate Pangram, because it can take a lot of time to get to a high or even a reasonable score, compared to just writing the thing yourself from the start. I've learned that a few times while tracking its releases. It's not perfect. But it's actually pretty good at telling you whether a piece of writing, overall, is likely to read as human or AI.

我对 Pangram 有点又爱又恨，因为相比一开始就自己写，想拿到高分，甚至只是拿到一个合理分数，都可能要花很久。我在追踪它多次发布的过程中，已经反复吃过这个教训。它并不完美，但确实相当擅长判断一篇文章整体上更像真人写作还是 AI 写作。

What I've seen is that it does pretty well at rewarding a unique perspective and personal stories, so it's been a good check on me to make sure those are in my writing, though not everything is going to benefit from them.

我观察到，它很擅长奖励独特视角和个人故事，所以它成了一个很好的检查器，提醒我确保文章里有这些内容；不过，并非所有写作都能从这些元素中获益。

Take Pangram as a guide, not the end goal. The end goal is writing that feels authentically human: your values, your stories, your experience. Pangram helps me with that, because if I'm forgetting them or not doing a good enough job, the score calls me out. Yes, there are occasional cases where it flags things incorrectly. I've run into some over time and I've generally emailed the team, but for the most part I think it does a pretty decent job of pointing at the places you could be better. I encourage you to try it.

把 Pangram 当作指南，而不是最终目标。最终目标是写出真实像人的文字：你的价值观、你的故事、你的经历。Pangram 在这方面帮到了我，因为如果我忘了这些东西，或者处理得不够好，分数会直接指出来。是的，它偶尔也会误判。我陆续遇到过一些情况，通常会给团队发邮件；但大多数时候，我认为它相当准确地指出了你还能改进的地方。我建议你试试。

I've used Pangram on everything from my articles on X, which is why you'll see a Pangram score at the end of many of my articles, to at least one book I'm working on in the background. That one was interesting. I have a version of the book where I didn't use Pangram and one where I did, and the one that does well on Pangram happens to have a lot more personal stories in it. That was exactly what the first version was missing.

我用 Pangram 检查过很多东西，从发在 X 上的文章，到至少一本我在幕后写着的书，所以你会看到我很多文章末尾都有一个 Pangram 评分。那本书很有意思。我有一版没用 Pangram，也有一版用了；在 Pangram 上表现好的那一版，恰好加入了多得多的个人故事。而那正是第一版缺少的东西。

Human writing still has a lot of value, and we need to keep it. You don't want a reader a few paragraphs into your article to realize it's heavily AI-generated and think, "Wait, is this person asking me to read slop? Why are they asking me to read slop?"

人类写作仍然很有价值，而且我们需要把它保留下来。你不会希望读者读了文章几段之后才意识到，它大量由 AI 生成，然后心想：“等等，这个人是在让我读 AI 垃圾内容吗？为什么他要让我读这种东西？”

But there's a silver lining. Comparing the two drafts of my book, what stands out to me most in the second version are the stories that weren't yet in the first. AI models will keep getting better at constructing sentences, and you can use them to help craft those. The rest of whatever you write will still improve the same way my book did: by adding more of you. After all, only you were there.

但事情也有好的一面。比较那本书的两个版本时，第二版中最打动我的，是那些第一版里还没有的故事。AI 模型会越来越擅长组织句子，你也可以让它们帮忙打磨这些句子。而你写下的其余内容，仍会像我的书一样沿着同一条路变好：加入更多真实的你。毕竟，只有你真正在场。

Good writing is useful, clear, and yours.

好的写作有用、清楚，并且属于你。

![Pangram 评分截图](https://pbs.twimg.com/media/HY-7pEobUAAx7cQ.png)

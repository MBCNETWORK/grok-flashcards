/* Grok Deck card catalog.
   Each card: id, category, level (1 Rookie, 2 Operator, 3 Expert), front, back.
   tip: pro tip. copyable: prompt the Copy button should take. */

const PROMPTS = {
  monday: [
    "Job: Monday check for [BRAND]. Draft nothing unless the notes file has something new.",
    "When: Monday morning.",
    "Read: [BRAND]-weekly.md",
    "Do:",
    "- List drafts still marked draft or ready.",
    "- List anything approved and not yet marked sent.",
    "- List claims with fewer than two sources.",
    "Where the result goes: the top of [BRAND]-weekly.md under today's date, and the Monday Page for [BRAND].",
    "If nothing changed: write \"Nothing new.\" and stop. Do not invent a topic to keep the cadence.",
    "Do not: send, post, email, or mark anything approved.",
    "Owner: [OWNER NAME]."
  ].join("\n"),

  newsletterSkill: [
    "Skill: Newsletter draft from notes.",
    "Use only the notes in the file I point you at. One brand: [BRAND].",
    "Shape:",
    "- Open with the story, not an announcement.",
    "- One point. One ask. About 350 to 450 words.",
    "- After the draft, list every factual claim and whether the notes give two sources.",
    "Voice: match the sample pasted under the notes. Do not describe the voice with adjectives.",
    "If the notes are thin: write \"Not enough to draft.\" and stop. Do not fill the gap from the open web.",
    "Do not: invent quotes, numbers, or a reader's private story. Do not mark it approved."
  ].join("\n"),

  chiefOrder: [
    "Job: Chief of staff for [OWNER NAME]. You route work. You do not write the pieces.",
    "When: each morning I run you, and when a shared file changes.",
    "Read: the brand files I name, one per brand.",
    "Do:",
    "- If a file says approved, point the cuts bot at that file. Name the file and the brand.",
    "- If a routine is due and its file says Nothing new, do not assign a makeup piece.",
    "- If two bots drafted the same brand today, keep the one whose source file is marked approved. Flag the other for the owner.",
    "Where the result goes: chief-log.md, dated, three lines only: Due, Waiting on owner, Nothing new.",
    "If nothing changed: write \"Nothing new.\" and stop.",
    "Do not: draft, send, post, or set a file to approved. Approved is the owner's word."
  ].join("\n"),

  cutsRoutine: [
    "Job: Cut short pieces from one approved newsletter. Brand: [BRAND].",
    "When: after [BRAND]-weekly.md is marked approved, and not before.",
    "Read: only that approved draft and its source list.",
    "Do:",
    "- Three short posts. Different openings. One idea each.",
    "- One reel script a person can say in under 40 seconds: what is on screen, what they say.",
    "- One card: one sentence, few enough words to read at arm's length.",
    "Where the result goes: [BRAND]-cuts.md. Status: draft.",
    "If the newsletter is not marked approved: write \"Nothing new.\" and stop.",
    "Do not: add claims that are not in the approved draft. Do not post. Do not mix in another brand."
  ].join("\n"),

  pitch: [
    "Subject: Your episode on parish life",
    "",
    "I caught the episode on parish life. The part about people staying after coffee is the one I have not forgotten.",
    "",
    "I wrote [BOOK TITLE] about [ONE CONCRETE THING THE BOOK ACTUALLY DOES]. I am not asking you to read it cold. If the subject belongs on the show, I can send a one-page brief and let you decide.",
    "",
    "Would a note like that be welcome?",
    "",
    "[YOUR NAME]",
    "[BRAND]"
  ].join("\n"),

  followup: [
    "Job: Follow-up drafts for outreach still waiting. Brand: [BRAND].",
    "When: the morning a note in outreach.md has been waiting 5 days, and again 5 days after that. Then stop.",
    "Read: outreach.md. Touch only rows marked unsent or sent. Never rows marked do-not-contact, replied, or closed.",
    "Do:",
    "- First follow-up: one or two sentences, the same ask, no new praise, no guilt.",
    "- Second follow-up: one sentence and an easy no. Then set the row to closed.",
    "- If the row has no sourced reason: do not write. Flag it.",
    "Where the result goes: the row in outreach.md, status still unsent, labeled follow-up 1 or follow-up 2.",
    "If nothing is due: write \"Nothing new.\" and stop.",
    "Do not: send email. Do not add a second ask. The owner sends. Owner: [OWNER NAME]."
  ].join("\n"),

  pitchSkill: [
    "Skill: Pitch from a person note.",
    "Read one row: name, why them, source, brand.",
    "Write a short note:",
    "- First sentence is the reason, and it must be in the source.",
    "- Then who I am, in one line: [YOUR NAME], [BRAND].",
    "- One ask only.",
    "- No invented personal details. No second brand. No pretend friendship.",
    "If the row has no source, write \"No source. No pitch.\" and stop.",
    "Leave the status unsent. The subject line has to be specific to this person."
  ].join("\n"),

  doNotContact: [
    "Job: Guard the do-not-contact list.",
    "Read: outreach.md, rows marked do-not-contact.",
    "Rule: no bot may draft, follow up, or suggest a pitch to a name on that list. If a row is marked do-not-contact, leave it.",
    "When you see a draft aimed at one of those names: say so in chief-log.md and do not improve the draft.",
    "If the list did not change: write \"Nothing new.\" and stop.",
    "Owner [OWNER NAME] is the only person who may remove a name."
  ].join("\n"),

  readingBrief: [
    "Job: Weekly reading brief for [OWNER NAME].",
    "When: the morning I name, once a week.",
    "Read: the questions in research.md marked open, and the links I left there. Do not wander off that list.",
    "Do:",
    "- For each open question, note what you could actually open. Quote, link, and date, or write Unknown.",
    "- Two sources, or it does not count as found.",
    "- If sources disagree, record both. Do not pick a winner.",
    "Where the result goes: research.md, under today's date, and a line on the open-questions Page.",
    "If there was nothing new to read: write \"Nothing new.\" and stop.",
    "Do not: draft the essay, the letter, or a post. Do not mark Safe to draft. That line is the owner's."
  ].join("\n"),

  sourceCheck: [
    "Skill: Source check.",
    "I will paste a paragraph, and the notes behind it.",
    "For each factual claim (names, dates, numbers, motives, \"most people\"):",
    "- Mark it sourced only if the notes give two sources you can point to.",
    "- Otherwise mark it cut.",
    "- Do not replace a cut with a new fact from memory.",
    "- Do not smooth the paragraph. Return it with claims marked, then a short list: keep, cut, unknown.",
    "If I did not paste notes, every claim is cut."
  ].join("\n"),

  claimCheck: [
    "Job: Check claims in a draft before it can be marked ready.",
    "When: I point you at a draft, before the owner reviews it.",
    "Read: the draft, and the research file it names. No other sources.",
    "Do:",
    "- List every sentence with a name, date, number, quote, or \"most people.\"",
    "- Next to each: keep (two sources in the file), cut (fewer than two), or disagree (the sources conflict).",
    "- Do not rewrite the draft to hide a cut.",
    "Where the result goes: under the draft, headed \"Claim check,\" dated.",
    "If the draft has no factual claims: write \"No factual claims to check.\" and stop.",
    "Do not: mark the draft approved, or add a sharper fact to replace a cut."
  ].join("\n"),

  repurpose: [
    "Skill: Repurpose an approved piece.",
    "Use only the approved text I paste or point to. Brand: [BRAND].",
    "Make:",
    "- One post. New opening. One idea. No new facts.",
    "- One reel script: what is on screen, and words a person can say in under 40 seconds.",
    "- One card: one sentence, readable at arm's length.",
    "If the source is not marked approved, write \"Not approved.\" and stop.",
    "Do not: add a number, a quote, another brand, or a first-person scene that is not in the source. Do not mark anything approved. Do not post."
  ].join("\n"),

  weekCuts: [
    "Job: Build the week's cuts after an essay is approved. Brand: [BRAND].",
    "When: the essay file is marked approved, and not before.",
    "Read: that file only.",
    "Do: one post, one reel script, one card, each with a different opening. One idea each.",
    "Where the result goes: [BRAND]-cuts.md, status draft, and three lines on the weekly Page (shape, status draft, link).",
    "If the essay is not approved: write \"Nothing new.\" and stop. Do not invent a topic to fill the week.",
    "Do not: post, schedule, or mark approved. Owner: [OWNER NAME]."
  ].join("\n"),

  charter: [
    "Job: Draft the weekly letter for [BRAND] from approved notes only.",
    "Teammates: Sources (you may read the research file). Chief of staff (may point you at the file). Owner [OWNER NAME], the only one who marks approved or sent.",
    "You do not hand work to Cuts. The chief of staff does that after approval.",
    "When you draft:",
    "- Use [BRAND]-weekly.md, and the research file only if it says Safe to draft.",
    "- Open on the story, not the announcement. One point. One ask. 350 to 450 words.",
    "- Under the draft, list claims that do not have two sources.",
    "- Set status to draft. Never approved. Never sent.",
    "If the notes are thin, or the research file is not safe to draft: write \"Not enough to draft.\" and stop.",
    "Do not: post, email, mix in another brand, or invent a quote, a number, or a review."
  ].join("\n"),

  weeklyReview: [
    "Job: Weekly review for [OWNER NAME]. You report. You do not draft.",
    "When: once a week, the morning I run you.",
    "Read: each brand file and the chief log.",
    "Do:",
    "- List files sitting in draft or ready, with the brand and the date.",
    "- List anything approved and not marked sent.",
    "- List routines that wrote \"Nothing new.\"",
    "- Name any file where a bot set approved or sent. That is a mistake.",
    "Where the result goes: the top of chief-log.md, dated, and the Monday Page.",
    "If everything is quiet: write \"Nothing new.\" and stop. Do not propose extra pieces to fill the week.",
    "Do not: rewrite a draft, send, or change a status word."
  ].join("\n"),

  imageBrief: [
    "Job: image options for one card. You do not pick the winner.",
    "Subject: a quiet morning hour. A table, a book closed, side light from a window. No faces. No fake quotations. No text painted into the image.",
    "Light: soft, from one side. Crop: simple, with room for a short line I will set later.",
    "Must not appear: a living artist's signature look, a logo, a crowd, a joke, broken letters.",
    "Offer 4 directions in words first (subject, light, crop). Make images only if I ask.",
    "I choose. If I do not choose, the status stays brief. Do not mark one approved."
  ].join("\n"),

  musicBrief: [
    "Job: a music bed under a speaking voice. Not a song.",
    "Length: 30 seconds.",
    "Energy: spare, slow, room to talk over it.",
    "No lyrics. No imitation of a named musician. No guessed hymn.",
    "It should sit under a voice, quieter than the voice, and end cleanly.",
    "Offer 3 takes at most. I pick. Write one line on each: what it is.",
    "Do not: add a beat that fights the words, fake an artist credit, or mark a take approved."
  ].join("\n"),

  threeCovers: [
    "Skill: three covers from a title and a subtitle.",
    "I will give you a title and a subtitle. Offer 3 directions.",
    "Each direction, in a few lines:",
    "- The feeling, one word.",
    "- What is on the cover (few elements).",
    "- What is not on it.",
    "- Where the title sits.",
    "Rules: no living artist's signature look. No fake review quotes. No text you expect a tool to paint by itself. I set the type.",
    "Do not pick a winner. I pick."
  ].join("\n"),

  fileTakes: [
    "Job: File this week's creative takes. You do not publish them.",
    "When: the day I name.",
    "Read: the works file for each piece in progress.",
    "Do:",
    "- List each piece: title, feeling, status (brief, options, chosen, dropped).",
    "- If I have marked a chosen take, keep my reject line next to it.",
    "- If I have not chosen, write \"Waiting on owner.\" Do not choose for me.",
    "Where the result goes: the works-in-progress Page, and the top of the works file, dated.",
    "If nothing moved: write \"Nothing new.\" and stop. Do not generate a fresh batch to look busy.",
    "Do not: post, upload, or mark approved."
  ].join("\n"),

  rejectNote: [
    "Skill: Reject note.",
    "I will describe an option I am throwing out (image, music take, or reel shot).",
    "Write one line, plain, that the next brief can obey. Start with \"Rejected:\" and the reason.",
    "Use reasons like: fake text, too cute, borrowed a living artist's look, wrong feeling, I cannot film this, sacred line on a careless image.",
    "Do not argue me back into the option. Do not offer a replacement unless I ask.",
    "File the line in the piece's notes."
  ].join("\n")
};

function withPrompt(lead, key) {
  return lead + "\n\n" + PROMPTS[key];
}

const CARDS = [
  {
    id: "mkt-01",
    category: "marketing",
    level: 1,
    front: "A bot offers to \"handle marketing.\" What do you give it instead?",
    back: "One job, in one sentence. \"You draft the weekly letter for this one brand.\" Not posting, not replies, not the other brand. A bot with every job has a hobby, not a desk."
  },
  {
    id: "mkt-02",
    category: "marketing",
    level: 1,
    front: "Who owns a brand when bots are doing the writing?",
    back: "A person. Name one human owner per brand. That person reads the draft and answers for what went out. The bot is staff. The owner is the name on the door."
  },
  {
    id: "mkt-03",
    category: "marketing",
    level: 1,
    front: "A routine prompt has to say four things. What are they?",
    back: "What to do. When to do it. Where the result goes. What to do when nothing changed. Miss the last one and the bot will invent work, or go quiet. Both waste the week."
  },
  {
    id: "mkt-04",
    category: "marketing",
    level: 1,
    tip: true,
    front: "The nothing-changed line",
    back: "End every routine with a plain rule: if nothing new happened, write \"Nothing new.\" and stop. Do not pad. Do not recap last week to look busy. An empty week should look empty, so you can trust the file."
  },
  {
    id: "mkt-05",
    category: "marketing",
    level: 1,
    front: "The marketing bot finished a draft. May it send?",
    back: "No. A draft stays a draft until the brand owner reads it. The routine stops in a file or on a Page the owner can open. You review. A person sends. Speed is not a reason to skip the read."
  },
  {
    id: "mkt-06",
    category: "marketing",
    level: 1,
    front: "Where does finished work go so the next bot can use it?",
    back: "In a shared file both bots can read. Name it for the job, like brand-weekly.md. Put the date, the draft, the sources, and a status word at the top. Chat scrolls away. The file is the handoff."
  },
  {
    id: "mkt-07",
    category: "marketing",
    level: 1,
    front: "What is a chief-of-staff bot for?",
    back: "It does not write the posts. It reads the shared files, sees what is due, and hands each job to the bot that owns it. One coordinator. Everyone else keeps a single craft."
  },
  {
    id: "mkt-08",
    category: "marketing",
    level: 1,
    front: "You keep pasting the same three instructions into the newsletter bot. What now?",
    back: "Save them as a skill. A skill is a step you can call again: the shape of the letter, the length, the ban on new claims, the stop if the notes are thin. You stop retyping. The bot stops guessing."
  },
  {
    id: "mkt-09",
    category: "marketing",
    level: 1,
    front: "What is a Page for, on a marketing desk?",
    back: "A place you can reopen tomorrow. A Monday Page can show drafts waiting, what went out, what is due, and which files said \"Nothing new.\" A chat is a conversation. A Page is the desk."
  },
  {
    id: "mkt-10",
    category: "marketing",
    level: 1,
    front: "A connector can reach a service you already use. What does that not give the bot?",
    back: "Your voice. A connector is a door. You still decide what walks through it. The bot may fetch or file. Sending, posting, and mailing stay behind the owner's yes."
  },
  {
    id: "mkt-11",
    category: "marketing",
    level: 1,
    front: "Two brands, one bot, one voice. What breaks?",
    back: "The brands. Readers can tell when everything sounds like the same intern. Give each brand its own letter bot, or two voice samples and two routines that may not mix files. Never one vague pile for both."
  },
  {
    id: "mkt-12",
    category: "marketing",
    level: 1,
    front: "Before taste even enters, what does a usable marketing draft have?",
    back: "The brand name. One point. A person it is for. Claims that need proof, marked and not smoothed over. An ask you can find. If the point is missing in the first three lines, send it back. Do not polish fog."
  },
  {
    id: "mkt-13",
    category: "marketing",
    level: 2,
    front: "Write the routine prompt for a Monday check on one brand.",
    back: withPrompt("Fill the brackets. The bot should run this without you in the room, and it should know how to stop.", "monday"),
    copyable: PROMPTS.monday
  },
  {
    id: "mkt-14",
    category: "marketing",
    level: 2,
    front: "Which bot owns the newsletter, and which owns the short posts cut from it?",
    back: "Two bots. The letter bot owns the long draft and the sources. A cuts bot owns only the cuts, and only after the file says approved. The chief of staff checks that the cuts bot waits. Neither bot posts."
  },
  {
    id: "mkt-15",
    category: "marketing",
    level: 2,
    front: "The research bot is done. Write the handoff marketing is allowed to use.",
    back: "A file, not a feeling. Date. The question. Three findings. Two sources on each, with a link and the date you read them. What is still unknown. One line: \"Safe to draft\" or \"Do not draft yet.\" If that line is missing, marketing waits."
  },
  {
    id: "mkt-16",
    category: "marketing",
    level: 2,
    front: "A new book needs a push. Which bots may touch it, and what is each one forbidden to do?",
    back: "Research: sources and reader questions only. It does not write ads. The letter bot: one letter from approved notes. The cuts bot: short pieces from that approved letter only. The chief of staff: dates and handoffs. None of them post. None of them invent a review, a sales figure, or a quote from a reader."
  },
  {
    id: "mkt-17",
    category: "marketing",
    level: 2,
    tip: true,
    front: "One owner, one red pen",
    back: "If two people may approve the same brand, nobody approved it. Put one name in the file header: Owner, and a status of draft. The bot may remind that person. It may not collect three soft yeses and call the piece done."
  },
  {
    id: "mkt-18",
    category: "marketing",
    level: 2,
    front: "The Monday routine ran. The notes file did not change. What gets written, and where?",
    back: "In the same results file, dated: \"Nothing new. No draft today.\" Then the bot stops. It does not rewrite last week's letter or hunt up a topic. Cadence without news trains people to skip you."
  },
  {
    id: "mkt-19",
    category: "marketing",
    level: 2,
    front: "Write the skill \"newsletter draft from notes.\"",
    back: withPrompt("A skill should be short enough to reuse and strict enough to trust. Name the voice sample, the shape, the length, and the thin-notes stop.", "newsletterSkill"),
    copyable: PROMPTS.newsletterSkill
  },
  {
    id: "mkt-20",
    category: "marketing",
    level: 2,
    front: "What belongs on the Monday marketing Page, and what does not?",
    back: "Belongs: the brand, drafts waiting, due dates, the last approval, links to the shared files, and anything that came back \"Nothing new.\" Does not belong: a fresh essay, a pile of raw links, or three full transcripts. If the Page takes ten minutes to read, it is a draft in disguise."
  },
  {
    id: "mkt-21",
    category: "marketing",
    level: 2,
    front: "The letter bot and the cuts bot both wrote posts today, and they do not match. What wins?",
    back: "The file marked approved. Delete cuts that are not in it. In the cuts bot's job, write: the source of truth is the file marked approved. If that file is missing, write Nothing new. Do not average the two drafts into a third voice."
  },
  {
    id: "mkt-22",
    category: "marketing",
    level: 3,
    front: "You have two brands, four working bots, and a chief of staff. Write the org chart in sentences.",
    back: "Chief of staff: reads both brand files, assigns only what is due, never drafts. One letter bot per brand, long draft only. Cuts bot: only from a file marked approved, labeled with the brand, and it refuses to mix them. You own both brands until you name another person. Do not add a fifth bot \"for ideas.\""
  },
  {
    id: "mkt-23",
    category: "marketing",
    level: 3,
    front: "Write the standing order for the chief-of-staff bot.",
    back: withPrompt("This is the job it keeps. It routes. It does not perform. Fill the brackets with your brands and your name.", "chiefOrder"),
    copyable: PROMPTS.chiefOrder
  },
  {
    id: "mkt-24",
    category: "marketing",
    level: 3,
    front: "A connector to your email is on. The bot wants to send the newsletter. What is the rule?",
    back: "The connector may place a draft where you send from. It may not send. The routine ends with \"Ready for owner\" and the owner's name. If the bot cannot tell a draft from a send, turn sending off and keep drafting. A missed week is cheaper than a wrong send."
  },
  {
    id: "mkt-25",
    category: "marketing",
    level: 3,
    tip: true,
    front: "Status is a word, not a mood",
    back: "Use four words in the file header and no others: draft, ready, approved, sent. Bots may set draft or ready. Only the owner sets approved. Only a person sets sent, after it actually went. If a bot writes approved, that is a bug in the job, not a shortcut."
  },
  {
    id: "mkt-26",
    category: "marketing",
    level: 3,
    front: "Write the routine a cuts bot runs after a newsletter is marked approved.",
    back: withPrompt("The bot waits for the word approved. Then it cuts. It does not go looking for a new idea.", "cutsRoutine"),
    copyable: PROMPTS.cutsRoutine
  },
  {
    id: "mkt-27",
    category: "marketing",
    level: 3,
    front: "Name the sentence you will reread every Monday before any draft.",
    back: "\"Does this file match the bot's one job, and did a person approve it?\" If the week's work is not that sentence, change the work or change the job. Do not add a bot to cover the gap. A new bot is for a new craft, not for a muddy one."
  },

  {
    id: "out-01",
    category: "outreach",
    level: 1,
    front: "A good pitch has three parts. What are they?",
    back: "One person. One reason that is actually theirs. One ask. If you need a paragraph of praise before the point, you do not yet know why you are writing. Cut until the reason can stand in a sentence."
  },
  {
    id: "out-02",
    category: "outreach",
    level: 1,
    front: "The outreach bot wrote a lovely note. Who hits send?",
    back: "You do. The bot drafts into a file marked unsent. The owner reads it, checks that every personal detail is real, and sends. A connector to email does not change that. Drafting and sending are different jobs."
  },
  {
    id: "out-03",
    category: "outreach",
    level: 1,
    front: "The notes do not mention a dog, a parish, or a new baby. The draft mentions one. What do you do?",
    back: "Take it out. If a detail is not in the notes, it is not in the pitch. Invented warmth is a lie with a friendly tone. Specific means you checked. It does not mean you guessed."
  },
  {
    id: "out-04",
    category: "outreach",
    level: 1,
    front: "What does \"specific\" mean in a first note?",
    back: "Their real work, named plainly: a piece they made, an episode, a line you can point to. \"I love what you do\" is not specific. Neither is a compliment that would fit anyone on the list. One true detail, then the ask."
  },
  {
    id: "out-05",
    category: "outreach",
    level: 1,
    tip: true,
    front: "The first sentence is the pitch",
    back: "Most people read the first line and decide. Put the reason there. Thanks can follow, short, or not at all. If the first sentence could be sent to a hundred people, it is not ready."
  },
  {
    id: "out-06",
    category: "outreach",
    level: 1,
    front: "Where do pitches live before they are sent?",
    back: "In one shared file, one row per person. Name, why them, the source you checked, the draft, the status (unsent, sent, replied, closed, do-not-contact), and the owner. The bot may edit a row. It may not change unsent into sent."
  },
  {
    id: "out-07",
    category: "outreach",
    level: 1,
    front: "Should the outreach bot research the person and write the pitch in one breath?",
    back: "No. Research first, in the research file, with sources. The outreach bot only drafts from a row that already has a real reason. If the reason is \"they seem big,\" there is no pitch. There is a blank row."
  },
  {
    id: "out-08",
    category: "outreach",
    level: 1,
    front: "How many times may you follow up?",
    back: "Decide the number before the first send, and write it in the routine. Twice is plenty for a stranger: one reminder, one easy no, then stop. A no-reply is an answer. Silence is not a dare to write a third time."
  },
  {
    id: "out-09",
    category: "outreach",
    level: 1,
    front: "You cannot name a real reason to write them. What is the move?",
    back: "Do not write. A list is not a reason. Leave the row empty or mark it closed. The bot's job includes refusing thin notes. Your job is to be glad it refused."
  },
  {
    id: "out-10",
    category: "outreach",
    level: 1,
    front: "May one pitch sell two of your brands?",
    back: "No. One brand per note. The reader did not agree to meet every project you have. If a second brand truly belongs, it gets its own reason and its own day. One note, one door."
  },
  {
    id: "out-11",
    category: "outreach",
    level: 1,
    front: "What is the difference between specific and creepy?",
    back: "Specific uses work they made public: a book, an episode, a talk. Creepy uses a private detail they did not give you, or a line that pretends you are already friends. When you are unsure, use the public work and a shorter note."
  },
  {
    id: "out-12",
    category: "outreach",
    level: 1,
    front: "What is a subject line allowed to do?",
    back: "Tell the truth about the note in a few words. It is not a riddle, a fake reply, or \"quick question\" with no question. If the subject over-promises, fix the subject. You are writing to a person, not trapping one."
  },
  {
    id: "out-13",
    category: "outreach",
    level: 2,
    front: "Write a short pitch to a podcast host. They ran an episode on parish life. You have a new book. You have not met.",
    back: withPrompt("Confirm the episode is real before this note exists. Replace every bracket. Keep one ask. You send it. The bot does not.", "pitch"),
    copyable: PROMPTS.pitch
  },
  {
    id: "out-14",
    category: "outreach",
    level: 2,
    front: "Write the follow-up routine. Unanswered notes should not live forever.",
    back: withPrompt("The routine drafts. It never sends. It knows when to stop, and it knows which rows it may not touch.", "followup"),
    copyable: PROMPTS.followup
  },
  {
    id: "out-15",
    category: "outreach",
    level: 2,
    front: "Which bot owns the list, and which bot owns the draft?",
    back: "The research bot may add a name only with a sourced reason. The outreach bot drafts from those rows and no others. The chief of staff can remind you which rows are waiting on your eye. You own the send. Do not let one bot both find people and send."
  },
  {
    id: "out-16",
    category: "outreach",
    level: 2,
    front: "What must the owner see on a pitch before it can be marked ready?",
    back: "The person, the one reason, the source of that reason, the one ask, and the brand. Status stays unsent. A pitch with a hole in any of those is not ready. Ready means a person could send this, not that a bot liked it."
  },
  {
    id: "out-17",
    category: "outreach",
    level: 2,
    tip: true,
    front: "Stop at the ask",
    back: "One ask. Do not add a second favor in the same note. A second ask is a second pitch hiding in the first. If they say yes, the next step can be a new note. \"While I have you\" is how trust leaks out."
  },
  {
    id: "out-18",
    category: "outreach",
    level: 2,
    front: "Nobody replied. Write the stop rule in the sentences a bot can follow.",
    back: "After the second follow-up, set the row to closed and do not draft again unless the owner reopens it. Do not scold them for silence. A closed row is a finished job. If there is a real reason later, it starts a new row. It does not reopen a closed one by habit."
  },
  {
    id: "out-19",
    category: "outreach",
    level: 2,
    front: "You have three subject lines for that pitch. Which kind do you keep?",
    back: "Keep the one that names the real reason in plain words. Drop the clever one, and drop the one that could be sent to anyone. You pick. The bot may offer options. It does not finalize the line that will sit in a person's inbox."
  },
  {
    id: "out-20",
    category: "outreach",
    level: 2,
    front: "What columns does the outreach file need so two bots can share it?",
    back: "Name. Brand. Why them. Source, including when you read it. Draft. Status: unsent, sent, replied, closed, or do-not-contact. Owner. Next date, or none. If a column is empty, the next bot does not invent it."
  },
  {
    id: "out-21",
    category: "outreach",
    level: 2,
    front: "Write the skill \"pitch from a person note.\"",
    back: withPrompt("The skill turns one solid row into one short draft. It does not go hunting for a personal life to mention.", "pitchSkill"),
    copyable: PROMPTS.pitchSkill
  },
  {
    id: "out-22",
    category: "outreach",
    level: 3,
    front: "Design the path from \"maybe this person\" to \"sent,\" naming each bot and the file.",
    back: "Research bot: adds a row only with a sourced reason. Outreach bot: drafts, status unsent. Chief of staff: lists rows that are due for your eye, and never drafts. You: edit, send, set sent. A reply comes back to you. The bot may file your notes. It does not continue the friendship."
  },
  {
    id: "out-23",
    category: "outreach",
    level: 3,
    front: "Write the chief-of-staff rule for people you will not contact.",
    back: withPrompt("Some names are a no. The file should say so once, and every bot should be able to read it.", "doNotContact"),
    copyable: PROMPTS.doNotContact
  },
  {
    id: "out-24",
    category: "outreach",
    level: 3,
    front: "The draft is funny, tight, and a little too familiar with a priest you have never met. Send the clever version?",
    back: "No. Clever is not permission. Rewrite it the way you would say it if he were across a table: the real reason, one ask, no joke at his expense, no fake friendship. If the only good line needed the fake familiarity, you do not have a pitch yet."
  },
  {
    id: "out-25",
    category: "outreach",
    level: 3,
    tip: true,
    front: "Read it out loud",
    back: "Read the note as if they are sitting there. Anywhere you speed up from shame, cut. Anywhere you added a detail you did not check, cut. If you would not say the first sentence to their face, it does not get to be an email."
  },
  {
    id: "out-26",
    category: "outreach",
    level: 3,
    front: "The email connector is on. What may the outreach bot use it for?",
    back: "To file a draft where you write from, still unsent, if you asked for that. Not to send. Not to save you a step on a quiet afternoon. If you cannot see a hard line between file and send, do not give the bot the send at all. You can paste a draft yourself."
  },
  {
    id: "out-27",
    category: "outreach",
    level: 3,
    front: "They replied yes. What is the bot's job now?",
    back: "It ends. File the reply, set the row to replied, and stop drafting. The yes is a person. You answer. A bot may later remind you that you promised a brief. It does not run the relationship."
  },

  {
    id: "res-01",
    category: "research",
    level: 1,
    front: "What do you write before anyone searches?",
    back: "The question, in one sentence. \"What did this author actually argue?\" beats \"look into the author.\" Put the question at the top of the research file. The bot searches that, not your hunch."
  },
  {
    id: "res-02",
    category: "research",
    level: 1,
    front: "When may a fact enter a draft?",
    back: "After two sources you opened, not two search results you only saw. One source is a lead. Zero is a rumor. The draft may say you do not know yet. It may not say a clean sentence you cannot stand behind."
  },
  {
    id: "res-03",
    category: "research",
    level: 1,
    front: "A recap and the original piece disagree in tone. Which do you cite for what was said?",
    back: "The original. A recap is a clue that the original exists. Read the piece, note the date, and quote only what you can point to. If you cannot get the original, say you are working from a recap, or leave the claim out."
  },
  {
    id: "res-04",
    category: "research",
    level: 1,
    front: "A fact has a number in it. What else has to sit next to it?",
    back: "The date the number is about, and the date you checked. Numbers go stale. A bare number with no time is how an old figure becomes today's claim. \"As of Tuesday, in the notes\" is allowed. A naked statistic is not."
  },
  {
    id: "res-05",
    category: "research",
    level: 1,
    front: "What should \"I don't know\" look like in the file?",
    back: "The word Unknown, plus the question you still have. Not a guess with soft verbs. Not a paragraph that sounds finished. Unknown is a status. It tells the next bot: do not draft this yet."
  },
  {
    id: "res-06",
    category: "research",
    level: 1,
    tip: true,
    front: "A link is not a source",
    back: "A source is a page you opened. Read the part you are using. Write who said it, where, and the date. A link you did not read is a rumor with better formatting. If the page is gone, find another source or drop the claim."
  },
  {
    id: "res-07",
    category: "research",
    level: 1,
    front: "Two solid sources disagree. What goes in the file?",
    back: "Both, with their names and dates, and no secret winner. Write what each one says, and that you are not choosing yet. Marketing may not smooth that into one confident line. Disagreement is a finding. Hiding it is how you publish a side."
  },
  {
    id: "res-08",
    category: "research",
    level: 1,
    front: "What is the shape of a research file another bot can trust?",
    back: "Question at the top. Then findings, each with two sources: name, link, date read, and a short quote or paraphrase you can stand on. Then Unknown. Then one line: Safe to draft, or Do not draft yet. No mood. No extra essay."
  },
  {
    id: "res-09",
    category: "research",
    level: 1,
    front: "The bot is one quote short of a beautiful paragraph. What may it do?",
    back: "Stop. It may not invent a quote, a date, or a number. It may not write something \"in their spirit.\" A missing quote is a hole. Holes stay holes until a source fills them, or the sentence goes."
  },
  {
    id: "res-10",
    category: "research",
    level: 1,
    front: "You already like the conclusion. How should the research bot search?",
    back: "Search the question, not the victory. Ask for the best source that would complicate your point, and the best source that would support it. If you only collect yeses, say so in the file. The question is still open."
  },
  {
    id: "res-11",
    category: "research",
    level: 1,
    front: "The only mention is one anonymous post. May it support a claim about a real person?",
    back: "No. An unnamed post is a lead at most. It does not go in a draft about a person's life, work, or faith. Find two sources you would say out loud, or write Unknown. Kindness includes not repeating fog."
  },
  {
    id: "res-12",
    category: "research",
    level: 1,
    front: "Who owns the research file?",
    back: "You do, unless you have named another person. Bots may add findings with sources. They do not set Safe to draft on a question about a living person, a parish, or a number. That line is the owner's. Put the name in the header."
  },
  {
    id: "res-13",
    category: "research",
    level: 2,
    front: "Write a routine for a weekly reading brief.",
    back: withPrompt("It collects. It does not publish. It tells you when the week was quiet.", "readingBrief"),
    copyable: PROMPTS.readingBrief
  },
  {
    id: "res-14",
    category: "research",
    level: 2,
    front: "Drill. A draft states a founding year, a statistic about readers, and a famous person's private motive. The notes have no sources. What stays?",
    back: "None of them. This is a drill, and all three were planted without sources on purpose. A year, a number, and a motive are exactly how bad facts sneak in. Two sources each, or they come out. Do not keep a sentence because it sounds like history."
  },
  {
    id: "res-15",
    category: "research",
    level: 2,
    front: "Which findings are safe to hand to the marketing bot?",
    back: "Only findings under a question marked Safe to draft, each with two sources you opened. Unknowns go along labeled as unknowns, so marketing does not fill them. A hunch, a single link, and a \"people are saying\" stay in research."
  },
  {
    id: "res-16",
    category: "research",
    level: 2,
    tip: true,
    front: "Quote, link, date",
    back: "All three, or the fact stays out. The quote shows what was said. The link shows where you got it. The date shows whether it is still the right year. Miss one and the next bot will treat a scrap as a source."
  },
  {
    id: "res-17",
    category: "research",
    level: 2,
    front: "How do you brief a research bot without stuffing the answer you want?",
    back: "Give the question, where the notes go, and what done means. Do not hand over the conclusion and ask for support. You may name a source you already trust as a place to start. You may not say \"make the case that.\" The case is a later draft, after the notes exist."
  },
  {
    id: "res-18",
    category: "research",
    level: 2,
    front: "What belongs on a Page of open questions?",
    back: "The question, the brand or project, the status (open, sourced, safe to draft, dropped), and the file where the notes live. Not the full quotes. If a question has sat open with no source, that is the work. Do not hide it under a draft."
  },
  {
    id: "res-19",
    category: "research",
    level: 2,
    front: "Write the skill \"source check\" for a paragraph you are about to keep.",
    back: withPrompt("The skill marks claims. It does not quietly repair them.", "sourceCheck"),
    copyable: PROMPTS.sourceCheck
  },
  {
    id: "res-20",
    category: "research",
    level: 2,
    front: "When do you stop researching?",
    back: "When the question is answered well enough for the piece you are actually making, or when you can name what is still unknown in one line. More tabs are not more truth. Write Enough to draft, or Stop, still unknown, and then stop."
  },
  {
    id: "res-21",
    category: "research",
    level: 2,
    front: "One research bot serves two brands. How do the notes stay clean?",
    back: "Every note is labeled with the brand, or with general. The bot may not paste one brand's sources into the other brand's draft to save time. A general note can be reused only if the owner says it fits. Two brands can share a researcher. They cannot share a pile."
  },
  {
    id: "res-22",
    category: "research",
    level: 3,
    front: "Design the handoff from research to the letter bot so a weak fact cannot sneak through.",
    back: "Research writes the file and stops at Safe to draft or Do not draft yet. Only the owner may set Safe to draft when the question touches a person, a parish, or a number. The letter bot is told: if that line is missing, write Nothing new and do not draft. The chief of staff checks the line before it assigns the letter. No side door through chat."
  },
  {
    id: "res-23",
    category: "research",
    level: 3,
    front: "The same claim shows up on a dozen pages. You still do not have two sources you trust. What now?",
    back: "Leave it out. Repetition is not confirmation. A dozen pages can copy one mistake. Find the earliest solid source and one more that does not merely repeat it, or write Unknown. A shorter piece is better than a borrowed error."
  },
  {
    id: "res-24",
    category: "research",
    level: 3,
    front: "Write the routine \"check this draft's claims\" before anything is called ready.",
    back: withPrompt("Run it on a draft that already exists. It hunts sentences that sound finished and are not.", "claimCheck"),
    copyable: PROMPTS.claimCheck
  },
  {
    id: "res-25",
    category: "research",
    level: 3,
    tip: true,
    front: "Check the confident sentence first",
    back: "The smoothest line is the one that skipped the file. Read the draft for numbers, dates, names, and \"most people.\" Those get a quote, a link, and a date, or they get cut. Do not spend your care on the adjectives and wave the facts through."
  },
  {
    id: "res-26",
    category: "research",
    level: 3,
    front: "You are starting an essay. What question list has to be finished before any drafting?",
    back: "Five to eight questions, each one sentence, each one a source could answer. Include one question that could wreck your favorite point. Put them in the research file as open. No prose draft until each is sourced or marked unknown on purpose. A list of claims is not a question list."
  },
  {
    id: "res-27",
    category: "research",
    level: 3,
    front: "Marketing wants a stronger ending than the research file will support. What may the letter bot not add?",
    back: "A new fact, a fake urgency, a number, a quote, or a motive. It may end on the story that was already sourced. It may ask the owner a question. It may not punch the ending up with a claim the file does not hold. Strong and unsupported is just loud."
  },

  {
    id: "con-01",
    category: "content",
    level: 1,
    front: "You have one true story. What three shapes can it become?",
    back: "A short post, a reel a person can say, and a card with one sentence. Same story. Different openings. If there is a long piece, it is the source. The cuts come after it is approved, not instead of it."
  },
  {
    id: "con-02",
    category: "content",
    level: 1,
    front: "How do you give a bot your voice?",
    back: "Paste a sample of your own writing. Two short pieces beat a list of adjectives. \"Make it punchy\" is a shrug. \"Match this sample. Do not copy its opening\" is an instruction. If the draft could belong to anyone, the sample was not in the prompt."
  },
  {
    id: "con-03",
    category: "content",
    level: 1,
    front: "What is the order of outline, draft, and cut?",
    back: "That order. Ask for an outline from the approved notes. You mark what stays. Then a draft of what you marked. Then a cut for length. \"Write a post\" from a blank page is how you get a bot's essay with your name near it."
  },
  {
    id: "con-04",
    category: "content",
    level: 1,
    front: "Who keeps the last line?",
    back: "You do. The bot may offer endings. You choose the one you would say, or you write a new one. The last line is the part people remember. Do not hand off the sentence you will have to live with."
  },
  {
    id: "con-05",
    category: "content",
    level: 1,
    tip: true,
    front: "Cut the throat-clearing",
    back: "Start where the story starts. \"In today's world\" is warm-up, not a beginning. Delete the first paragraph and see if the piece gets better. It usually does. Put that rule in the skill, or you will delete the same paragraph forever."
  },
  {
    id: "con-06",
    category: "content",
    level: 1,
    front: "Every cut starts with the same sentence as the essay. What went wrong?",
    back: "You made one piece and pasted it into three boxes. The post may start on the image. The reel may start on a line you can say in one breath. The card gets the sentence with no setup. Same story. Not the same first line."
  },
  {
    id: "con-07",
    category: "content",
    level: 1,
    front: "The bot asks how long. What do you answer?",
    back: "A number. A post: a length you will actually read aloud. A reel: the seconds a person can say. A card: few enough words to read at arm's length. \"Whatever feels right\" is how you get a speech. Length is a decision you make before the draft."
  },
  {
    id: "con-08",
    category: "content",
    level: 1,
    front: "What is the content bot forbidden to add?",
    back: "New claims, new numbers, other brands, fake urgency, and a private story that is not in the notes. It may shape what is already approved. It may not go searching \"to make it richer.\" Richer, with sources, is the research bot's job."
  },
  {
    id: "con-09",
    category: "content",
    level: 1,
    front: "A week's posts are drafted on Monday. When do they become real?",
    back: "After you read them. Scheduling is a send. The file stays draft or ready until you mark the ones that may go. A routine may line them up. It may not decide the week's posts while you are away from the desk."
  },
  {
    id: "con-10",
    category: "content",
    level: 1,
    front: "What is a reel script, really?",
    back: "What is on screen, and the words a person can say. Not a wall of text with \"cut to\" sprinkled on it. Short lines. One idea. If you would run out of breath, it is too long. You perform it, or you do not post that one."
  },
  {
    id: "con-11",
    category: "content",
    level: 1,
    front: "You promised yourself a cadence. The week has no real story. What do you publish?",
    back: "Less. Cadence is not a reason to invent a take. The file can say Nothing new. A quiet week is better than a noisy empty one. A bot that keeps you \"visible\" with filler is training people to scroll past your name."
  },
  {
    id: "con-12",
    category: "content",
    level: 1,
    front: "When is a story allowed to be cut into posts?",
    back: "After the source piece is marked approved. Not from a chat, not from a hunch, not from a draft the owner has not read. Repurposing multiplies whatever you got wrong. Approve once, then cut."
  },
  {
    id: "con-13",
    category: "content",
    level: 2,
    front: "Turn this into three shapes, and add no facts. A man stays after the talk and says the book named a grief he had not said aloud.",
    back: "Post: start on him staying, not on how grateful you are. Reel: you to camera, two or three sentences, no new details about his life. Card: one line, such as \"He stayed after, and said the quiet part.\" Do not name him, guess the grief, or add a moral he did not ask for. You were there, so \"I\" can stay. The details stay inside what you were given."
  },
  {
    id: "con-14",
    category: "content",
    level: 2,
    front: "Write the skill that turns one approved essay into a post, a reel, and a card.",
    back: withPrompt("The skill may shape. It may not upgrade the facts. Call it only on a file marked approved.", "repurpose"),
    copyable: PROMPTS.repurpose
  },
  {
    id: "con-15",
    category: "content",
    level: 2,
    tip: true,
    front: "One idea per card",
    back: "If the card needs \"and,\" it is two cards. One sentence, big enough to read, in your words. A card is not a thread. When the sentence is trying to be the whole essay, you have not chosen yet."
  },
  {
    id: "con-16",
    category: "content",
    level: 2,
    front: "You asked for five headlines. What do you do with them?",
    back: "You pick, or you write a sixth. The bot does not mark one final. Read them out loud. Keep the one that tells the truth without a trick. Drop any line that adds a claim the essay does not make."
  },
  {
    id: "con-17",
    category: "content",
    level: 2,
    front: "How does the content bot use the research file?",
    back: "It reads findings marked safe to draft, and it may use only those. Unknowns stay out of the prose, or they stay labeled unknown. It does not open a fresh search to add color. Color that needs a source goes back to research."
  },
  {
    id: "con-18",
    category: "content",
    level: 2,
    front: "Words are going on an image. What is the test?",
    back: "You can read them at arm's length, on a phone, without squinting. Few words. Your sentence, not a paragraph shrunk to fit. If the picture fights the words, change the picture. The line is what you are responsible for."
  },
  {
    id: "con-19",
    category: "content",
    level: 2,
    front: "Which jobs become a skill, and which stay a one-time ask?",
    back: "A skill is a step you have already repeated: repurpose an approved essay, cut a reel script, check a draft for new claims. A one-time ask is this piece, this odd exception. Do not save an exception as a skill. You will call it later and teach the bot the wrong normal."
  },
  {
    id: "con-20",
    category: "content",
    level: 2,
    front: "What does a weekly content Page show?",
    back: "Each piece: title, shape (post, reel, card, letter), source file, status (draft, ready, approved, sent), and the day you mean to use it. Not the full text of everything. You should see what is waiting on you in one look. Link the file. Do not paste the essay onto the Page."
  },
  {
    id: "con-21",
    category: "content",
    level: 2,
    front: "The draft sounds like you and makes a claim you did not check. What wins?",
    back: "The file. A familiar voice carrying a new fact is the dangerous one, because you will nod. Strike the claim or send it back to research. \"It sounds like something I would say\" is not a source."
  },
  {
    id: "con-22",
    category: "content",
    level: 3,
    front: "One approved essay should feed a week. Which bot does which piece?",
    back: "The letter bot already wrote the essay. It does not also write the week. The cuts bot makes the post, the reel script, and the card from the approved file only. The chief of staff puts the three on the Page as draft. You approve each shape separately. A reel does not inherit approval from the essay. Nobody posts."
  },
  {
    id: "con-23",
    category: "content",
    level: 3,
    front: "Write the routine that builds the week's cuts after an essay is approved.",
    back: withPrompt("It runs because the essay was approved, not because the calendar looks empty.", "weekCuts"),
    copyable: PROMPTS.weekCuts
  },
  {
    id: "con-24",
    category: "content",
    level: 3,
    front: "The piece sounds like you, the facts check out, and you still do not want it sent. Is that enough?",
    back: "Yes. Taste and conscience are yours. A draft can be accurate and still be unkind, early, or below your standard. Mark it dropped and say why in one line, so the same move does not come back next week. You do not owe a routine a send."
  },
  {
    id: "con-25",
    category: "content",
    level: 3,
    tip: true,
    front: "First person is earned",
    back: "If you did not live the scene, do not let the bot tell it as \"I.\" Secondhand stories stay secondhand, and only with care if a person could be recognized. The bot will reach for \"I\" because it is vivid. Vivid and false is worse than plain."
  },
  {
    id: "con-26",
    category: "content",
    level: 3,
    front: "Name three cuts you will delete even when they are on brand.",
    back: "A joke at a reader's expense. A private detail that was not offered for the public. A line that turns a person, a grief, or something sacred into a prop. You can like the rhythm and still kill the line. Write your three into the skill's ban list so you are not renegotiating them late at night."
  },
  {
    id: "con-27",
    category: "content",
    level: 3,
    front: "Write what the week's content Page must show you in one glance.",
    back: "The brand. The source essay and its status. Three shapes, each with a status and a link to the file. Anything marked Nothing new. The owner's name. No full captions pasted in, no lecture about numbers, no second brand mixed in. If you cannot tell what is waiting on you, the Page failed."
  },

  {
    id: "bot-01",
    category: "bots",
    level: 1,
    front: "What is the smallest true description of a bot?",
    back: "One job, in one sentence a stranger could repeat. \"Drafts the letter for this brand from the approved notes.\" If the sentence needs \"and,\" you are about to build two jobs. The sentence goes where you will see it again, not only in a chat you will forget."
  },
  {
    id: "bot-02",
    category: "bots",
    level: 1,
    front: "How should you name a bot?",
    back: "For the job. Letter, Sources, Cuts. Not for a personality or a joke. You will forget a cute name on a tired day. You will not forget a name that says what it is allowed to touch."
  },
  {
    id: "bot-03",
    category: "bots",
    level: 1,
    front: "What belongs in a routine, and what belongs in a chat?",
    back: "A routine is work that repeats: the Monday check, the claim pass, the follow-up that stops. A chat is the odd piece: this essay, this person, this mess. If you are retyping a routine, save it. If you are forcing a one-off into a routine, you will automate a mistake."
  },
  {
    id: "bot-04",
    category: "bots",
    level: 1,
    front: "What is a skill, in practice?",
    back: "A reusable step you were tired of explaining. Short. It says the input, the shape of the output, and the stop rule. \"Repurpose an approved essay\" can be a skill. \"Be helpful\" cannot. If the skill is a page long, it is a junk drawer."
  },
  {
    id: "bot-05",
    category: "bots",
    level: 1,
    front: "What is a Page, the morning after?",
    back: "The desk you open instead of scrolling old chats. It shows status, links, and what is waiting on you. If you cannot tell from the Page what to do next, it is only a poster. Fix it until one glance is enough."
  },
  {
    id: "bot-06",
    category: "bots",
    level: 1,
    tip: true,
    front: "One sentence, or it is two bots or zero",
    back: "If you cannot say the job in one sentence, you do not have a bot yet. You have a wish. Split the wish into crafts, or delete it. A bot that \"helps with the brand\" will do a little of everything and own none of it."
  },
  {
    id: "bot-07",
    category: "bots",
    level: 1,
    front: "What is a teammate?",
    back: "A named bot or a named person this bot may hand work to. \"The other bots\" is not a list. Write who may receive the file, and that the owner is asked before anything is marked ready. If a name is not on the list, there is no handoff to them."
  },
  {
    id: "bot-08",
    category: "bots",
    level: 1,
    front: "What does the chief of staff not do?",
    back: "The craft. It does not write the letter, the pitch, or the caption while it is \"in there anyway.\" It reads the files, names what is due, and points at the bot whose sentence matches the job. A chief of staff that also creates is just another overloaded bot with a bigger title."
  },
  {
    id: "bot-09",
    category: "bots",
    level: 1,
    front: "How do you describe a connector in one sentence?",
    back: "\"This bot may read this, and may file drafts there. It may not send.\" If you cannot finish that sentence, you do not know what you turned on. A connector is a permission. Keep it boring and exact. Turn on the smallest one that does the job."
  },
  {
    id: "bot-10",
    category: "bots",
    level: 1,
    front: "How do bots hand work to each other?",
    back: "Through a shared file, with a status word. Not through a vague \"tell the other one.\" The chief of staff can point to the file. The next bot reads the file. The file is the table they pass work across. Chat is how instructions drift."
  },
  {
    id: "bot-11",
    category: "bots",
    level: 1,
    front: "When do you add another bot?",
    back: "When a repeated job is a different craft from the ones you already named. Research is not letter-writing. Cuts are not the letter. Do not add a bot because you are curious or annoyed. A new bot is a new sentence you are willing to keep."
  },
  {
    id: "bot-12",
    category: "bots",
    level: 1,
    front: "What do you still do by hand on purpose?",
    back: "Approve. Send. The last line. Any judgment about a real person. The yes on a topic that touches someone's faith, family, or good name. Write that list down. A desk that automates those is not efficient. It is unattended."
  },
  {
    id: "bot-13",
    category: "bots",
    level: 2,
    front: "Write the charter for the newsletter bot: one job, teammates, and a stop.",
    back: withPrompt("A charter is the sentence plus the edges. If it is not in the charter, the bot does not grow the job on its own.", "charter"),
    copyable: PROMPTS.charter
  },
  {
    id: "bot-14",
    category: "bots",
    level: 2,
    front: "Five bots are named Helper, Spark, Buddy, Wizard, and Brain. Fix the team.",
    back: "Retire the names. Keep the crafts you actually repeat: Sources, a letter bot for one brand, Cuts, and a chief of staff. Give each a one-sentence job and a file. Five personalities with no edges will all try to write the post. That is a crowd, not a team."
  },
  {
    id: "bot-15",
    category: "bots",
    level: 2,
    front: "You are about to save something. Is it a routine, a skill, or a Page?",
    back: "If it runs on a when, it is a routine: Monday, or when the file is approved. If it is a step you call, it is a skill: source check, pitch from a row. If it is a view you return to, it is a Page. Do not make a Page try to do the work, or a routine try to be the place you look."
  },
  {
    id: "bot-16",
    category: "bots",
    level: 2,
    tip: true,
    front: "A bot does not approve itself",
    back: "The bot that drafts does not set approved, and it does not set sent. Approval is a person, named in the file. If a routine can move its own work to approved, you built a loop with no owner. Ready is the bot's ceiling. Approved is yours."
  },
  {
    id: "bot-17",
    category: "bots",
    level: 2,
    front: "Who is allowed to hand work to the cuts bot?",
    back: "The chief of staff, by pointing at a file marked approved, and you. The letter bot does not nudge Cuts from inside a draft. The research bot does not. Put those names on the cuts bot's teammate list. If the approved file is missing, Cuts writes Nothing new and stops."
  },
  {
    id: "bot-18",
    category: "bots",
    level: 2,
    front: "What does the first week of a bot desk actually set up?",
    back: "The sentences, the files, and one routine each. Not ten. Name the owner. Create the shared files with the status words. Run each routine once while you watch. Fix the sentence where the bot wandered. A first week that \"automates the brand\" is a week you will spend undoing."
  },
  {
    id: "bot-19",
    category: "bots",
    level: 2,
    front: "How do you review a bot's week without rereading every chat?",
    back: "Open the Page. Read the status words. Open only the files marked ready. Check one routine that said Nothing new and make sure that was true. Look for anything a bot tried to approve by itself. Then stop. If you must reread every chat, the files are not the real desk yet."
  },
  {
    id: "bot-20",
    category: "bots",
    level: 2,
    front: "A skill is huge and full of exceptions from last month. What do you do?",
    back: "Cut it to the normal case. Keep the exceptions in a note you own, not in the skill. A skill that remembers every odd Tuesday will do the odd thing on a normal Tuesday. Short skills get used. Long ones get skipped, and then you are pasting again."
  },
  {
    id: "bot-21",
    category: "bots",
    level: 2,
    front: "Two brands, one chief of staff. May they share a voice bot?",
    back: "They may share the chief of staff, because routing is one craft. They may not share a voice. One letter bot per brand, each with its own sample and its own file. A shared voice bot will sand the brands into one. The chief of staff does not write."
  },
  {
    id: "bot-22",
    category: "bots",
    level: 3,
    front: "Design the desk for two brands: a book letter, and a separate short-form brand. One sentence per bot.",
    back: "Chief of staff: routes from the files, never drafts. Sources: fills research files, never writes copy. Letter bot: the long draft for the book brand only, from approved notes. Cuts: post, reel, and card, only from an approved file, labeled by brand. Outreach: drafts unsent notes from sourced rows. You own both until you name someone else. There is no bot called \"content.\""
  },
  {
    id: "bot-23",
    category: "bots",
    level: 3,
    front: "Write the chief of staff's weekly review routine.",
    back: withPrompt("Once a week it tells you the truth about the files. It does not celebrate, and it does not draft a replacement week.", "weeklyReview"),
    copyable: PROMPTS.weeklyReview
  },
  {
    id: "bot-24",
    category: "bots",
    level: 3,
    front: "A bot is drifting. Name the symptom and the fix.",
    back: "The symptom: the week's output is not the job sentence. It wrote pitches, or it posted, or it helped the other brand. The fix: put the sentence back in the charter, narrow the teammates, and remove the permission it used to wander. Do not add a supervisor bot to scold it. Put the edge back."
  },
  {
    id: "bot-25",
    category: "bots",
    level: 3,
    tip: true,
    front: "Read the job sentence every Monday",
    back: "Before the drafts. If the work in the file is not that sentence, change the work or change the sentence the same day. A sentence you never reread is a slogan. That one-minute read is the management. Skipping it is how you wake up with a crowd of bots and no desk."
  },
  {
    id: "bot-26",
    category: "bots",
    level: 3,
    front: "Which connectors stay off until a person has done the send by hand for a while?",
    back: "Anything that can send, post, or email as you. Also anything that reaches a private inbox of people who did not ask to hear from a bot. Start with reading and filing. Add a louder permission only after you have watched the stop rule work. You can always paste. You cannot always unsend."
  },
  {
    id: "bot-27",
    category: "bots",
    level: 3,
    front: "Write the \"still by hand\" list for this desk. Five lines.",
    back: "Start here, then make it yours. You approve every send. You write or choose the last line. You decide a pitch goes out. You mark safe-to-draft when a real person is involved. You choose the take on an image, a piece of music, or a reel. Put the list where the chief of staff can read it. A bot that can do these is spending your name."
  },

  {
    id: "art-01",
    category: "creative",
    level: 1,
    front: "Who is the creator when a tool offered the options?",
    back: "You are. The tool drafts, varies, and speeds the boring middle. The byline stays yours because the choices were yours: the feeling, the take, the cut, the no. If you cannot point to a choice you made, do not put your name on it yet."
  },
  {
    id: "art-02",
    category: "creative",
    level: 1,
    front: "What do you decide before a prompt for an image, music, or a reel?",
    back: "The feeling, in plain words. Quiet, severe, warm, spare. One feeling. Then the job: a card, a bed under a voice, a shot you can actually make. A prompt with ten moods becomes a collage. Pick the feeling. The adjectives can wait."
  },
  {
    id: "art-03",
    category: "creative",
    level: 1,
    front: "What is in an image brief?",
    back: "The subject. The light. The crop. The words, if any, and how many. What must not appear. What the image is for. Leave out \"make it epic,\" and leave out a living artist's signature look. Then you reject most of the results. That rejection is part of the work."
  },
  {
    id: "art-04",
    category: "creative",
    level: 1,
    front: "May you ask for a living artist's signature style?",
    back: "No. That look is not a filter you own. Describe the light, the materials, the crop, and the feeling in your own words. If the result only works because it imitates someone you could name, throw it out. Your name does not get to borrow theirs."
  },
  {
    id: "art-05",
    category: "creative",
    level: 1,
    front: "What is in a music brief for a reel?",
    back: "The job: a bed under a voice, not a song pretending to be a record. Length in seconds. Energy: spare, moving, or still. No lyric you did not write. No \"in the style of\" a living musician. You will throw options away. The brief should make the throwaways obvious."
  },
  {
    id: "art-06",
    category: "creative",
    level: 1,
    tip: true,
    front: "Point at your own last piece",
    back: "\"Like the card from last month, quieter\" beats a pile of mood words. Your past work is a reference you actually own. A tool that can see what you already chose will wander less than a tool drowned in adjectives."
  },
  {
    id: "art-07",
    category: "creative",
    level: 1,
    front: "What do you hand a person who has to film or say the reel?",
    back: "A shot list and the words. What we see. What is said. About how long. If the list needs a crew you do not have, it is a wish, not a plan. Write the version you can make this week. Cross out the shots that lie about your actual room."
  },
  {
    id: "art-08",
    category: "creative",
    level: 1,
    front: "The tool gave you eight options. Who picks?",
    back: "You. Save the one you pick and a line on why the others lost: too cute, wrong feeling, text you cannot read. That line makes next week's brief smarter. \"They all kind of work\" means you have not chosen."
  },
  {
    id: "art-09",
    category: "creative",
    level: 1,
    front: "Where do the chosen take and the rejects go?",
    back: "In a file for that piece. The chosen file, the feeling you wanted, and one line each on the rejects. The Page links to it. Do not leave the winner in a chat. Next month you will not remember which frame you meant."
  },
  {
    id: "art-10",
    category: "creative",
    level: 1,
    front: "There will be words on the picture. What is the rule?",
    back: "Few, and readable at arm's length. Your sentence. If a tool painted the letters, read every character before it ships. Broken words do not go out. When in doubt, set the type yourself over a picture that leaves room for it."
  },
  {
    id: "art-11",
    category: "creative",
    level: 1,
    front: "The result is pretty and empty. What do you do with it?",
    back: "Reject it. Pretty is cheap. Empty means there is no subject you chose and no job. Do not post it to stay active. Write a better brief, or make nothing. An empty frame with your name on it teaches people your name means nothing in particular."
  },
  {
    id: "art-12",
    category: "creative",
    level: 1,
    front: "Where do generated pictures often fib?",
    back: "Hands, text, faces, and anything that should be a specific real thing: a building you know, a book, a street, a vestment. Look there on purpose. If it is wrong, it is out. You are the first audience. Do not hope nobody zooms."
  },
  {
    id: "art-13",
    category: "creative",
    level: 2,
    front: "Write an image brief for a card about a quiet morning hour. No fake quotes.",
    back: withPrompt("Subject, light, crop, and a ban list. Then you look, and you throw most of them away.", "imageBrief"),
    copyable: PROMPTS.imageBrief
  },
  {
    id: "art-14",
    category: "creative",
    level: 2,
    front: "Write a music brief for a 30-second bed under a voice. No lyrics.",
    back: withPrompt("Purpose, length, energy, and the bans. The piece serves the voice. It does not perform instead of you.", "musicBrief"),
    copyable: PROMPTS.musicBrief
  },
  {
    id: "art-15",
    category: "creative",
    level: 2,
    front: "Write a shot list for a 30-second reel: you, a phone, a window, one sentence from your own book.",
    back: "Window light, the closed book, your hands. Then you, to the camera, say the sentence once. Then the page, with no flying titles. End on your face after the line, not on a slogan. Cut any shot that needs a drone, a crowd, or a room you are not in. If a tool offered those, write \"rejected: not my room.\""
  },
  {
    id: "art-16",
    category: "creative",
    level: 2,
    tip: true,
    front: "Write the ban list first",
    back: "Before you praise what you want, list what must not appear. No fake text. No living artist's look. No joke laid on something sacred. No crowd you do not have. A ban list does more than a paragraph of wishes. A tool fills silence with a cliché. Do not leave the silence."
  },
  {
    id: "art-17",
    category: "creative",
    level: 2,
    front: "Write the skill \"three covers from a title and a subtitle.\"",
    back: withPrompt("Three directions, one feeling each, and a reminder that you pick. The skill does not crown a winner.", "threeCovers"),
    copyable: PROMPTS.threeCovers
  },
  {
    id: "art-18",
    category: "creative",
    level: 2,
    front: "What may a creative routine file, and what may it never do?",
    back: "It may file options, your chosen take, and the reject notes, on a day you name. It may set the Page to draft. It may not publish, post, upload, or mark approved. Work that goes out while you are away is not a system. It is someone else using your name. The routine ends in the file."
  },
  {
    id: "art-19",
    category: "creative",
    level: 2,
    front: "The brief says warm, epic, sacred, minimal, cinematic, tender, and bold. What do you write instead?",
    back: "One mood. Seven moods is no mood. For a quiet morning hour: spare, side light, no crowd, no caption baked into the picture. Delete the rest. Bold can be a different piece. A tool asked to be everything will hand you a poster."
  },
  {
    id: "art-20",
    category: "creative",
    level: 2,
    front: "A person sang or spoke. A tool drafted other parts. How do you credit the piece?",
    back: "Name the person for what they did. Do not imply a human played every note if a tool made the bed. You still own the edit and the final cut. One plain line is enough. Do not dress the tool up as a band, and do not erase the person who showed up."
  },
  {
    id: "art-21",
    category: "creative",
    level: 2,
    front: "What is on the works-in-progress Page?",
    back: "Title. The feeling, in a few words. Status: brief, options, chosen, or dropped. A link to the file with the chosen take and the reject line. The owner. Not every discarded image pasted inline. You should see what is waiting on your eye. Chosen still does not mean posted."
  },
  {
    id: "art-22",
    category: "creative",
    level: 3,
    front: "Lay out a small loop for one reel. Who writes, who briefs, who decides?",
    back: "You write the sentence, or you approve a draft of your sentence. A brief may turn your shot list into image options only where you truly need a made image. It does not invent shots you cannot film. You pick every take. The chief of staff files status on the Page and does not choose the frame. Nothing posts from the loop."
  },
  {
    id: "art-23",
    category: "creative",
    level: 3,
    front: "Write the routine that files this week's creative takes and then stops.",
    back: withPrompt("It remembers what you picked. It does not announce it to the world.", "fileTakes"),
    copyable: PROMPTS.fileTakes
  },
  {
    id: "art-24",
    category: "creative",
    level: 3,
    front: "You want a card with a line of Scripture or a prayer. What is the rule?",
    back: "You choose the line. You choose the image. If the image is careless, cute, or joking, it does not go out. A tool may offer options. It does not get to be casual with sacred words. Read every letter yourself. If the picture is not worthy of the words, set your own sentence in type you can read, or make nothing. Nothing is allowed."
  },
  {
    id: "art-25",
    category: "creative",
    level: 3,
    tip: true,
    front: "One constraint that matters",
    back: "Pick a single constraint and obey it. Only window light. Or only ten words. Or only sounds you could make in the room. One hard edge teaches your standard faster than twelve soft wishes. If the result breaks the constraint, it is a no, even when it is pretty."
  },
  {
    id: "art-26",
    category: "creative",
    level: 3,
    front: "Write the one line a tool may not cross in your creative work.",
    back: "You need a sentence you do not renegotiate per piece. You might start from this and edit it until it is yours: no sacred text on an image you would not put in a friend's hands, and no style that belongs to a living artist. Put the real sentence in the charter, and in the reject skill. A line you have not written down will lose to a pretty option at the end of the day."
  },
  {
    id: "art-27",
    category: "creative",
    level: 3,
    front: "Write the skill \"reject note,\" so you do not relearn the same no every week.",
    back: withPrompt("One line on why it lost. The next brief should be able to read those lines.", "rejectNote"),
    copyable: PROMPTS.rejectNote
  }
];

globalThis.CARDS = CARDS;

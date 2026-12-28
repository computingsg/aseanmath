# The primary maths tutor

`primary-maths-tutor/SKILL.md` turns a chatbot into a Socratic maths tutor for a primary class, with the teacher in
charge. Use it in one of two ways:

- **Any chatbot, including Google Gemini:** paste everything below the second `---` line into a new chat, then type
  the topic, level and country. The topic finder (`../finder.html`) writes a version that already carries one topic.
- **Gemini skills, or an agent that reads `SKILL.md`:** upload the `primary-maths-tutor` folder. In December 2026
  Gemini skills needed an adult's personal Google account.

## Where it comes from

It is an adaptation of **socratic-tutor** from [Jane Street's agent skills](https://github.com/janestreet/agent_skills)
(commit `45a7e47`, 30 November 2026). Theirs is a strict tutor for an adult who is teaching themselves. Kept from
it: the diagnostic before any teaching, the skill map with levels 0 to 5, one question at a time, a smaller question
instead of the answer, levels that are earned on two checks, review without warning, the saved state and the
commands. Changed for children: a teacher is always in charge, questions are short and use real objects, a hint
comes after two wrong tries, praise is honest but warm, lessons are short, and no personal details are asked for.

Jane Street publishes its skills under the MIT licence, and this adaptation keeps that licence:

> The MIT License
>
> Copyright (c) 2026 Jane Street Group, LLC <opensource-contacts@janestreet.com>
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation
> the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
> to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of
> the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
> THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

Changes are © 2026 ComputingSG, under the same licence.

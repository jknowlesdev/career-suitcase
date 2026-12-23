# Survey, then pick

For a naming, layout or formatting-convention decision. This covers any new term a question would coin, and any name a ticket coined in passing that a spec now fixes as an interface.

1. **Scope.** List every kind of content the thing holds or does, now and later, each with its source (glossary, ADR, ticket). Done when no option could be ruled out by a fact missing from the list.
2. **Survey** what exists: the written rule that already governs the choice (`CODING_STANDARDS.md`, an ADR), the glossary, names already in use, the accepted convention outside this repo (official or de facto; check `docs/influences.md`) with its primary source, words other tools have taken, past attempts.
3. **Fit test.** State the sentences or cases the choice must pass.
4. **Offer 3–4 complete alternatives** as one grilling-format question in the conversation: lettered options, each with a short preview block (names, paths), and your recommendation.
   - One option fits the existing convention: this repo's, or the accepted one outside it, named with its source.
   - Include the simplest option that passes the fit test. Recommend a heavier one only for a named, current need.
   - Check each option for a near-collision with an existing file or term, and for what it would wrongly seem to cover.

Done when every option has passed or visibly failed the fit test and the collision check, and the User has picked.

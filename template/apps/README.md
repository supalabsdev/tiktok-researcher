# apps/ — one folder per app you research

The agent writes every file here; the Atlas (`./researcher atlas`, http://localhost:3210)
reads them in place. Files are the interface: fixed paths, fixed headings. A missing file
is an empty room on its page, never an error.

    apps/<slug>/                 <slug> is the app's name in lowercase, and its project name in pipeline/state/pipeline.json
      APP.md                     the app: what it is, the niche phrase, the hero features
      product.json               the product callout facts: name, subtitle, button, icon, source, fetchedAt
      icon.jpg                   the App Store icon
      niche/
        NICHE.md                 the keywords, the doors run, the search log
        searches/                photo.<kw>.p<N>.json (the Photo tab door: slideshows), general.<kw>.p<N>.json
                                 (the general search door: recent videos); <kw>.<WINDOW>.json (the video door: the post search)
        covers/<postId>.jpg      the first slide of every slideshow found, the cover of every video
        batches/<date>/          one batch (a hand-in or the weekly refresh): LINKS.md (what you brought,
                                 verbatim), posts.raw.json (every post read), <handle>/<postId>/ (slides, or
                                 video + cover + contact sheets + transcript, comments, post.json),
                                 screenshots/, BATCH.md (the read), dropped.tsv (the off-niche posts taken out);
                                 the niche page reads LINKS.md, posts.raw.json and BATCH.md
        marks.json               the curation marks of the niche page: per <platform>:<id>, out (ruled out), study
                                 (fetch it in full) or keep, by you or the agent (the niche-curate skill)
        CLEANUP.md               the cleanup rules the agent applies after every search, refresh and batch read
                                 (shape: docs/niche-cleanup.example.md)
        learnings.md             your findings, dated sections, the shape of brain/learnings-slideshows.md
        anatomy.md               your findings' post-table rows, the shape of brain/SLIDESHOW-ANATOMY.md
        architecture.md          your findings' account-table rows, the shape of brain/ACCOUNT-ARCHITECTURE.md


`brain/` (read-only, shipped by the researcher) is read together with `niche/` by the cross-app
read and the niche read. Money is spent only in the competitor-apps phase and the niche
phase, in cents, and the agent says the figure first.

The content factory (ugckit) adds its own folders here later: `strategy/`, `handles/`,
`production/`, `PRODUCT-SCREENS.md`. The researcher never writes them.

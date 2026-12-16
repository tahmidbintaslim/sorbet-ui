# Sorbet UI launch kit

> Product Hunt launch kit: plan, social posts and marketing copy. Copied on Dec 15, 2026 from the working doc (https://claude.ai/artifact/Ez53TeqQkcNo24CmSAyk8J), which may be newer. Drafts only: nothing here has been posted.

Schedule verified Dec 16, 2026 · Product Hunt launch: Saturday, Dec 19 at 3:01 PM Bangkok (8:01 AM UTC / 12:01 AM Pacific). The Product Hunt day ends Sunday, Dec 20 at 2:59 PM Bangkok.

Nothing here has been posted or sent. Every post below is a draft for you to edit and post yourself, or for me to post once you say yes.

## Fix before launch

- **Website version:** the homepage at sorbetui.tahmid.space still says "Version 0.1.0 on npm". The Product Hunt description, maker comment and npm all say 0.1.1. Fixed in sorbet-ui pull request 88 (Dec 14), which waits for you to merge.
- **X:** The Product Hunt maker profile lists `@tahmidspace`.
- **Video (optional):** The [16-second export](images/sorbet-launch-video-1080x1080.mp4) still says Dec 15 on its end card. Don't post it as-is. Use the date-free hero/carousel below, or re-export the video with Dec 19 before uploading it.

## Launch-day plan (Bangkok time)

### Friday, Dec 18

- Fix the website version line above.
- Post the LinkedIn teaser (below) in the evening.
- Write a list of 15 to 25 people to message personally: former colleagues, React or MUI friends, classmates. Personal messages bring most first-hour visits.
- Turn on Product Hunt notifications on your phone so you see comments.

### Saturday, Dec 19

- **2:45 PM:** be at your computer. Have the posts open and ready to paste.
- **3:01 PM, live:** Check both Sorbet UI and Tapas UI on Product Hunt. Verify the maker comments and links, then paste each product's own live link into its drafts.
- **3:05 PM:** Post Sorbet UI on LinkedIn and X first; give Tapas UI its own slot at 3:20 PM. Send Sorbet-specific personal messages only where relevant.
- **3:30 PM to 6 PM:** Sweep Product Hunt comments for both launches together.
- **8 PM to 9 PM:** Post the Sorbet X follow-up, then do one shared comment sweep for Sorbet and Tapas. Keep optional community posts separate and product-specific.
- **Before signing off:** Check both Product Hunt pages for unanswered comments.

### Sunday, Dec 20

- **7 AM to 9 AM (US evening):** catch up on comments.
- **2:59 PM:** Product Hunt day ends.
- **Evening:** Post the Sorbet thank-you after the Product Hunt day closes. Tapas UI launched alongside Sorbet on Saturday; UML Studio goes live Sunday at 3:01 PM.

### The week after

- Add the Product Hunt badge to the README and website (Product Hunt gives you the embed code on the page).
- Publish the DEV article (outline below) on Dec 24 or 25, or later if the holiday timing is inconvenient.
- Dec 19 is launch day; leave the shared r/webdev Showoff Saturday slot to Tapas UI if using it. Consider a separate Sorbet post later.
- Turn useful comments into GitHub issues and reply on Product Hunt when they ship.

### Product Hunt etiquette

- Ask for feedback and comments, not upvotes. Product Hunt penalises vote requests and vote rings.
- Share the Product Hunt page link itself, not a link that goes through another site.

## Social posts

### LinkedIn teaser (Friday, Dec 18 evening)

Sorbet UI launches Saturday, Dec 19 on Product Hunt.

It started with my own Material UI dashboards. They worked, but they looked dated, and moving to Tailwind or shadcn meant rewriting every screen.

Sorbet UI keeps Material UI underneath. You swap in one theme, and the MUI buttons, inputs, tables and dialogs you already have restyle with no code changes.

It goes live at 3:01 PM Bangkok time. I'll share the link here when it's up, and I'd really value your feedback.

\#react #materialui #opensource

### LinkedIn launch post (Saturday, Dec 19 at 3:05 PM)

Sorbet UI is live on Product Hunt today.

If you have a React app on Material UI that looks a few years old, this is for you. Wrap it in one ThemeProvider and your existing screens restyle, with no rewrite.

What's in it:\
• 30 components with one API for variant, color and size\
• Light and dark themes, with every color pair checked for WCAG AA contrast\
• Dark mode with no flash on server-rendered pages\
• 54 copy-paste blocks and 8 free templates, installable with the shadcn CLI

It's free, MIT licensed, and I maintain it on my own. I'd love to hear what would make you try it on your MUI app, here or on Product Hunt: \[Product Hunt link\]

\#react #materialui #opensource #producthunt

Image: the square hero image, or images 1, 2 and 3 as a carousel (see Launch images).

### X thread (Saturday, Dec 19 at 3:05 PM)

1. I just launched Sorbet UI on Product Hunt. It reskins your Material UI app without rewriting it. \[Product Hunt link\] (attach the wide hero image)
2. The problem: my MUI dashboards looked dated, and every modern kit I tried meant leaving MUI and rewriting each screen.
3. Sorbet keeps MUI underneath. Add one ThemeProvider and your existing Button, TextField, Table and Dialog restyle.
4. 30 components share one API: 5 variants, 7 colors, 5 sizes. Light and dark themes are AA contrast checked, and dark mode doesn't flash on server-rendered pages.
5. 54 copy-paste blocks and 8 templates install with the shadcn CLI. npm i @sorbet-ui/react @sorbet-ui/theme. Free and MIT. Feedback very welcome.

### X follow-up (Saturday, Dec 19 at 8 PM)

Morning, US devs. Sorbet UI is on Product Hunt today: one theme swap and your existing Material UI screens look new, light and dark. I'd love to hear what's missing. \[Product Hunt link\]

### Personal message (WhatsApp, LinkedIn or Discord)

Hey \[name\], I'm launching a small open-source project on Product Hunt today called Sorbet UI. It restyles Material UI apps without a rewrite. If you have a minute, I'd really value your honest take in the comments: \[Product Hunt link\]. No pressure at all, and thanks.

### Reddit, r/reactjs (optional, Saturday, Dec 19 at 8 PM)

Read the subreddit's rules on self-promotion before posting. Link GitHub rather than Product Hunt, and write it as a share, not an ad.

Title: I built a theme layer that reskins an existing Material UI app without a rewrite (open source)

Body: My MUI dashboards looked dated, and the usual advice was to move to Tailwind or shadcn and rewrite every screen. I went the other way: Sorbet UI is a CSS-variables theme plus 30 components on top of Material UI v7 and v9. Swap the theme and stock MUI components restyle. Dark mode is right on server-rendered pages before JavaScript loads, and every color pair is checked for WCAG AA. It's MIT and early (0.1.1), so I'd like to hear where it breaks on your app. GitHub: github.com/tahmidbintaslim/sorbet-ui

### Thank-you post (Sunday, Dec 20 evening)

Sorbet UI's Product Hunt day is done. Thank you to everyone who tried it, left a comment or opened an issue. \[One thing you learned from the feedback.\] I'm working through the requests now.

Tapas UI launched alongside Sorbet UI on Saturday. If you build with Next.js and shadcn/ui, I'd love to hear what you think of its launch-page sections too.

### Replies you may need on Product Hunt

- **How is this different from shadcn/ui?** shadcn/ui needs Tailwind and a rewrite of each screen. Sorbet keeps your Material UI components and restyles them with a theme, and the blocks still install with the shadcn CLI.
- **Does it work with my MUI version?** It supports Material UI v7 and v9.
- **Is it free?** Yes, MIT licensed, no account needed.
- **Thanks:** Thank you for trying it. If you hit anything odd on your app, a GitHub issue helps me fix it fast.

## DEV article outline (Dec 24–25 or later)

Title: Reskinning a Material UI app without rewriting it

1. The problem: dated MUI screens and the cost of a rewrite.
2. The approach: one CSS-variables theme so stock MUI components change.
3. Dark mode with no flash on server-rendered pages.
4. Testing contrast: WCAG AA on every color pair, axe on 427 stories in light and dark.
5. What's next, and a link to GitHub and Product Hunt.

## Marketing kit

### One-liner

Reskin your Material UI app without rewriting it.

### Short description (under 260 characters)

Sorbet UI is a theme and component kit for React apps on Material UI. Swap in one theme and the MUI screens you already have look modern, in light and dark, with no rewrite. Free and MIT.

### Long description

Sorbet UI is a theme and component layer for React apps built with Material UI v7 and v9. Wrap your app in one ThemeProvider and the MUI buttons, inputs, tables and dialogs you already use restyle, with no code changes.

It adds 30 components that share one API for variant (solid, soft, outlined, ghost, plain), 7 colors and 5 sizes. Light and dark themes come from one CSS-variables theme, so server-rendered pages look right in both modes before JavaScript loads. Every color pair is tested for WCAG AA contrast, and all 427 stories pass axe in light and dark.

To move faster, start from 54 copy-paste blocks or 8 free templates, installable with the shadcn CLI. Sorbet UI is free, MIT licensed and maintained by one developer.

### Key features

- Theme first: existing MUI screens restyle with no code changes
- One API across 30 components: 5 variants, 7 colors, 5 sizes
- Light and dark themes, WCAG AA contrast on every color pair
- No dark mode flash on server-rendered pages
- 54 blocks and 8 templates, installable with the shadcn CLI
- Storybook to try every control

### Who it's for

React teams and solo developers with an existing Material UI app who want a modern look without migrating to another library.

### Install

npm i @sorbet-ui/react @sorbet-ui/theme

### Links

- Website: sorbetui.tahmid.space
- Storybook: sorbet-ui.vercel.app
- npm: npmjs.com/package/@sorbet-ui/react
- GitHub: github.com/tahmidbintaslim/sorbet-ui
- Product Hunt: add the page link once it's live

### Visuals

- **Have:** Product Hunt thumbnail and 3 gallery images (1270 by 760).
- **Make:** before and after image of one MUI screen, square (1080 by 1080) for LinkedIn and wide (1600 by 900) for X.
- **Make:** 30 to 45 second screen recording of a theme switch, light to dark.
- **Make:** short GIF of a block being added with the shadcn CLI, for the X thread or README.

### Launch images (remade Dec 14)

All screens are real renders of Sorbet UI 0.1.1 components and themes. The files are in `docs/marketing/images/`.

**1. Hero, square, for LinkedIn and the Friday teaser.** Sorbet components in light and dark:

![Modern UI for your Material UI app: Sorbet UI in light and dark](images/sorbet-1-hero-1080x1080.png)

**1. Hero, wide, for the first X post:**

![Modern UI for your Material UI app, with the install command](images/sorbet-1-hero-1600x900.png)

**2. One API, square, for X post 4 or a LinkedIn carousel.** Every button variant and color, light and dark:

![One API for every component: 5 variants by 7 colors](images/sorbet-2-one-api-1080x1080.png)

**3. Before and after, square, for X post 3.** The same stock MUI code under the default theme and the Sorbet theme:

![Same MUI code, restyled: stock MUI above, Sorbet theme below](images/sorbet-3-before-after-1080x1080.png)

On LinkedIn, the three square images work as one carousel post in the order 1, 2, 3.

**Launch video, square, 16 seconds (old export; do not post).** The [existing video](images/sorbet-launch-video-1080x1080.mp4) has an obsolete Dec 15 end card. Re-export with Dec 19 or use the date-free images above.

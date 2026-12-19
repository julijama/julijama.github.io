# Comments

Comments under the blog posts are by [Disqus](https://disqus.com), on its free plan. Readers sign in with a
Disqus, Google, Facebook, X, Microsoft or Apple account, or comment as guests if that's on (a guest's
comment waits for approval). Julija moderates in the Disqus dashboard.

The free plan shows ads with the comments, and Disqus sets cookies. So nothing of Disqus loads until a
reader clicks **Show the comments**; the choice is remembered on that device (with "Ask me first next
time" to undo it). That keeps the site free of trackers and of a cookie banner. Everyone can also
**Reply by email**.

Disqus runs only on the live site, under published posts: never on drafts and never in `npm run dev`.
Everything Disqus creates is public, and Disqus advises keeping a site's shortname off
[drafts and test copies](https://help.disqus.com/en/articles/1717221-best-practices-for-staging-development-and-preview-sites).

The shortname is `julijamartinkute`, in `COMMENTS` in `src/site.ts` (empty: posts show only the email
option). A post's thread is tied to its address and the id `blog/<post>`, so renaming a post's folder
starts a new thread (Disqus' URL mapper can move the old one).

## Setting up Disqus

Done once, signed in to Disqus. In case it needs doing again:

1. **Register the site** at <https://disqus.com/admin/create/> and choose its **shortname** (it can't be
   changed later). The free **Basic** plan is enough; choose the manual install with the **Universal
   Embed Code** and skip its instructions, the code is already in the site.
2. **Settings → General**: the website's address, `https://julijamartinkute.com`.
3. **Settings → Advanced**: add `julijamartinkute.com` to
   [Trusted Domains](https://help.disqus.com/en/articles/1717206-how-to-use-trusted-domains), and turn off
   **Tracking** ([data sharing](https://help.disqus.com/en/articles/1717117-how-to-edit-your-data-sharing-settings)).
4. **Settings → Moderation**: whether guests may comment and which comments wait for approval
   ([moderation settings](https://help.disqus.com/en/articles/4461282-moderation-settings)).
5. **Emails**: <https://disqus.com/home/settings/moderation/> sets the emails about new comments (check
   the spam folder the first time).
6. Put the shortname in `COMMENTS` in `src/site.ts`.

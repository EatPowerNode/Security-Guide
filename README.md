# A Security Guide for Linux

A beginner’s guide to Linux security. The chapters, in order, are
[Signing in](signing-in.html), [The filesystem](the-filesystem.html),
[Using AppArmor](using-apparmor.html), [Using UFW](using-ufw.html),
[Software updates](software-updates.html), [systemd](systemd.html),
[Cryptography](cryptography.html), [Backups](backups.html),
and [Applications](applications.html).

The site is static HTML and CSS in this repository, ready for GitHub Pages.

## Read it locally

Open `index.html` in a browser, or serve this directory:

```bash
python3 -m http.server 8765
```

Then visit <http://127.0.0.1:8765/>.

## Publish on GitHub Pages

1. Push the `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose the `main` branch and the folder `/ (root)`, then save.

The published site is `https://eatpowernode.github.io/Security-Guide/`.

`.nojekyll` tells GitHub Pages to serve the files as they are. Links are relative, so the repository name in the URL needs no extra base-path setting.

## Add a chapter

1. Copy `using-apparmor.html` to a new file.
2. Give it one `h1`, and a table of contents whose links match the heading ids.
3. Add a chapter card on `index.html`, and a link in the header of each page.

Put commands in `figure.cmd` blocks and example output in `figure.sample` blocks. Link the manual a fact came from, and list sources at the bottom of the chapter. Give each external link `target="_blank"` and `rel="noopener noreferrer"`, so a citation opens beside the guide. Chapter links stay in the same tab.

## License

The guide text is CC0 1.0. See `LICENSE`.

The fonts in `assets/fonts/` are Fraunces, Literata, Outfit, and IBM Plex Mono, each under the SIL Open Font License. Each font’s license text is in that directory.

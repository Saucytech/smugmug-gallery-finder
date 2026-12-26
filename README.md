# SmugMug Gallery Finder

[**Build your form**](https://saucytech.github.io/smugmug-gallery-finder/) · [Use this template](https://github.com/Saucytech/smugmug-gallery-finder/generate)

Give clients one place to enter a gallery code. Paste a plain HTML Content Block on your SmugMug site. A small static page reads the code and opens the matching URL. SmugMug controls viewing, downloads and passwords. No API credentials, database, analytics scripts or build step.

## Will it work for my galleries?

| Folder | Gallery address | Code to give a client |
| --- | --- | --- |
| https://studio.smugmug.com/Clients | https://studio.smugmug.com/Clients/Maple-24 | Maple-24 |
| https://studio.smugmug.com/ | https://studio.smugmug.com/Portfolio | Portfolio |

Copy the exact URL name, including capitalization. Use 1–100 ASCII letters, digits, hyphens or underscores, beginning with a letter or digit. The gallery must be one level below the folder. The wizard checks the URL structure locally. Only a visitor test confirms access.

**Use a direct invitation or full share link for unlisted galleries with keys and private content.** This tool cannot reconstruct missing keys, grant access, or check whether a gallery exists. Never enter passwords or confidential codes. The embedded form uses GET. The host receives the code in the URL and it may appear in logs and history. The standalone finder processes typed codes in the browser.

## Install

1. Open the builder above. Enter your HTTPS folder address and a public example inside it. Set your labels, color and optional help link. Enter the address of your new finder page if you want a 404 retry link.
2. Select **Generate HTML** and copy the form. Create a new **Custom Web Page** in SmugMug Site Organizer. Start with **Anyone with the Link (Unlisted)**.
3. Choose **Customize Design → This Page Only → HTML & CSS → HTML**. Drag the block into the center of the page. Paste the form in the HTML tab. Save, then publish. [Content block guide](https://www.smugmughelp.com/hc/en-us/articles/18212941353364-Fine-tune-my-Site-Design-with-content-blocks)
4. Open the page signed out. Try the exact example, a typo and a blank entry. Verify the destination and any password prompt. If the editor strips the form, copy the standalone finder link from the builder into a navigation button.
5. Optionally put the retry link on your custom 404 page. Keep a single copy of the form. A 404 can mean a typo or restricted access.

## Host your own

Choose **Use this template** on GitHub. In your copy, open **Settings → Pages**, choose **Deploy from a branch**, select **main / (root)** and save. Open the published address shown by GitHub and generate your form there. The builder automatically uses that installation for submissions. Copies are independent. For another static host, serve the files together over HTTPS. Review [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) when choosing hosting.

For a custom photography domain, edit the `customHosts` array in your own copy of `finder.js` to include the exact hostname you control, e.g. `['www.studio.example']`. Keep the allowlist narrow. Anyone can construct a request to the redirect. Keep secrets and client lists out of the repository.

## Development

Run `node --test` with Node 24. Serve this directory with a static HTTP server to use ES modules. The setup page is `index.html`, the shared and standalone handler is `open.html`. To uninstall, remove the block and any retry or menu links pointing to it.

Independent project by Saucytech. SmugMug is a trademark of its owner.
